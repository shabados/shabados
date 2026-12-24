# iOS: what we found out the hard way

Things the code can't tell you: what was tried and failed, what was measured on a device,
and how to check it still holds. Read the part you are about to change. Add to it when
you learn something, and take out what stops being true.

## Pinch

**Pinch-to-zoom, reworked and verified on iPhone and iPad (2026-10-10).** The font
size changes live, in 1/6pt steps, at sensitivity 0.75 (the text grows about 1.68×
when the fingers spread to twice their distance). The row under the fingers is
highlighted, and is put back where it was **once, when the fingers lift**. A pinch
that starts between rows anchors to the one nearer the middle of the screen.

**Do not correct the scroll position during the pinch.** It used to be corrected on
every step, and at large sizes the reader jittered badly: each step re-wrapped lines
and the lazy list re-estimated the heights of rows off screen, so every correction
was computed from guesses and the position bounced. Removing the per-step
correction removed the jitter entirely. Previewing by drawing the reader scaled
(`scaleEffect`) and applying the size on release was also tried: no jitter, but the
size change was too hard to judge while pinching. The reasoning is also in the doc
comment on `pinchToZoom`.

**Known limitation:** the row's return on release is accurate to within **one line
height**, because `scrollTo(_:anchor:)` aligns a row's own anchor with the viewport's
and cannot express "40% into this row at 25% down the screen". Exact positioning
needs iOS 18's `ScrollPosition` with offsets — available at this app's deployment
target (26.0, [interaction.md](../../docs/interaction.md#platform-targets)) but not
yet used. Proposed: after release, read the anchor row's frame and
`ScrollPosition.scrollTo(y:)` the offset that puts its focal point back under the
fingers.

## Rotation

**A rotation keeps the line being read at the top.** That line is the first row
with at least 40% of its Gurmukhi showing below the bar. Only the Gurmukhi counts,
because transliterations make rows longer or shorter. The reader records it on
every scroll while the width is unchanged, and after a width change puts it back
with `scrollTo(_:anchor: .top)`, the call a tap uses (`holdOrRestore` and `topLine`
in `BaniReaderView.swift`). It lands with its row's top just below the bar, so a
part-way offset is not kept.

- **Why by hand.** Left alone, a rotation kept whatever SwiftUI anchored to, and
  rows above it that were never measured at the new width were placed by
  estimated height, so the reader jumped upwards: the same source of error as the
  pinch jitter above. A `ScrollPosition` binding is not used: it picks its own top
  row, and on a rotation it left the reader shifted 16pt sideways.
- **"Below the bar" is 0 in the rows' coordinates.** Measured on an iPhone: the
  row just below the bar reads a top edge of 0 in portrait and landscape.
  `contentInsets.top` and `safeAreaInsets.top` report the bar's height (113 / 78)
  and must not be subtracted; with either, every rotation moved the reader down
  one line. If it drifts by a line per rotation again, check this first.

**Verified on an iPhone (2026-10-15).** The test is the observations that showed
the jump. Each must keep the line in place from the first rotation on, in a long
bani with a continuation expanded, at the default size and at a large pinched
size, with and without pronunciations:

- Scrolled to an arbitrary spot, a rotation either way used to jump upwards.
- A line tapped in portrait stayed at the top through a rotation to landscape and
  back again.
- A line tapped in landscape moved upwards on the rotation to portrait, including
  after a portrait tap that rotated correctly.
- After that first jump, ten or more rotations returned to the same line with no
  further drift. A fix that only holds from the second rotation on has not fixed
  it.

## Tapping a line

**A tap scrolls to an offset, not to the tapped row's id.** The reader binds a
`ScrollPosition` and calls `scrollTo(y:)`, animated with `.smooth` over 0.5s
(`tapLine` in `BaniReaderView.swift`).

- **Why not an id.** An animated scroll to an id leaves the scroll view holding
  that id, and it snaps back to it later. This is true of `ScrollViewProxy.scrollTo`
  and `ScrollPosition.scrollTo(id:)` alike, with or without `.scrollTargetLayout()`.
  Measured on an iPhone (2026-10-15): through the next drag, the binding still
  reported the tapped id with `isPositionedByUser` false, and partway into the drag
  the content offset returned in one frame to the tap's target, with no change in
  content height. An unanimated scroll to the id does not do this, but a second,
  unanimated scroll after the animated one does not clear it.
- **The offset.** The tapped row's top in the reader's space, plus `contentOffset.y`,
  plus `contentInsets.top`. `scrollTo(y:)` measures from below the bar and
  `contentOffset` does not: without the inset the line landed 113pt short in
  portrait. The row is on screen, so its frame is measured, not estimated.
- **Not `UIScrollView.setContentOffset`**, which also did not snap back: the
  binding keeps the tap within SwiftUI. The binding is not used for rotation (see
  above).

**Verified on an iPhone (2026-10-15).** The test is the observations that showed
the snap-back. Each must hold in a long bani, portrait and landscape, for tapped
lines near the top and further down, with and without pronunciations:

- Tap a line, wait for the highlight to fade, then scroll slowly either way. It used
  to jump back to where the tap put it, once, at some point; scrolling was normal
  after that, until the next tap.
- Where it happened varied by line and direction, with no rule found. In Jap Ji
  Sahib, the line after "Jap" was first seen to jump going up and never going
  down; in the measured runs, scrolling down, it jumped when the tapped row had
  scrolled 101pt under the bar.
- Scrolling while the tap's scroll was still animating did not cause it, and nor
  did scrolling without having tapped.

## Journeys beneath the viewer

**The app opens to the viewer, with Journeys beneath it** (`ReaderShell.swift`).
The Journeys sidebar is a stand-in: a Nitnem list under the specified header. A
cold launch, and 15 minutes without activity, show the default screen (ਸਤਿ ਸ੍ਰੀ
ਅਕਾਲ and pills); what is being read is held in memory only. What was last read is
saved (`LastRead`, UserDefaults `lastReadId`/`lastReadAt`), so the default screen
offers `continue reading` for a daily bani read in the last 8 hours, even after a
force quit ([reading-shell.md](../../docs/requirements/reading-shell.md#how-long-continue-reading-is-offered)). Opening slides the
viewer aside, leaving a 72pt edge that returns to it (more in landscape: the
sidebar's width is the screen's short side less 72pt, `ReaderShell.travel`); a horizontal drag anywhere
opens and closes it; opening gives a light haptic. Findings the code relies on:

- **Nothing may clip to a layer's layout frame.** That frame stops at the safe
  area: a `clipShape` there cut the text off below the status bar and left a gap
  above the home indicator. Masks and overlays that cover a layer ignore the safe
  area themselves.
- **The viewer is moved with `visualEffect`, not `offset`.** Its outline is
  `ConcentricRectangle`, which matches the display at rest (55pt, checked against
  UIKit's own value), but a concentric corner shrinks by its distance from the
  display's corner, and `offset` moves the frame, so the corners went square.
  While moved the corners also keep a 55pt minimum. `GeometryProxy.concentricCornerRadii`
  (iOS 27) returned nothing on a full-screen view, so the radius is not read.
- **The viewer is masked only while moved**, as on Android. Masked at rest, its
  corners showed the white sidebar in screenshots, screen recordings and AirPlay
  mirroring, which are square (2026-11-10). At rest its mask is square.
- **Everything that follows the slide reads the value being drawn, never the
  state it is going to** (`ViewerCard`, an `Animatable` modifier). The shell's
  `progress` comes from `journeysOpen` and `dragX`, which an animation sets to
  their end at once, so in a close by animation (tapping the edge, or a swipe
  the animation finishes) it is 0 from the first frame. A `progress != 0` check
  against it squared the corners at the start of the close, and as an
  `if`/`else` in the mask it faded between its two shapes, so the viewer turned
  partly see-through and the sidebar's words showed through it (iPhone,
  2026-11-10). The wash, mask, hairline and shadow are one modifier given
  `progress` as animatable data; the mask is one shape whose corners change,
  never a conditional view, and its change is not animated. Android reads the
  slide's animated value inside `graphicsLayer` and draw blocks, the same rule.
- **The sidebar is plain SwiftUI: no `NavigationStack`, no `List`.** It zooms from
  95% as the viewer slides, and the UIKit-backed containers answered the zoom by
  laying out again at the smaller size; at full size everything jumped and a row
  appeared. Its header is a `safeAreaBar`, which keeps the scroll edge effect.
  **A native Journeys was tried and set aside (2026-11-10)**: one `List` (sidebar
  style, `Section`, rows as `Button`s so re-tapping the open bani still returns to
  the viewer) with `JourneysBrand` as a toolbar item, on every device; on iPhone in
  its own `NavigationStack`, hosted in a `UIHostingController` and zoomed by
  `UIView.transform` (placed by `bounds`/`center`, `safeAreaRegions = []`, set in
  `context.animate`). Run on device, both with that zoom and with none, it had
  jank the plain panel does not, and gave iPad and the Duo nothing yet needed. The
  plain panel and its SwiftUI zoom stay; revisit when Journeys needs list
  behaviour (keyboard focus on iPad, swipe actions, context menus).
- **The two layers ignore the safe area entirely; their contents take the measured
  insets as fixed amounts.** An outer `GeometryReader` respects the safe area only to
  read its insets. Inside, the sidebar and the viewer are each a card the size of the
  screen: top and bottom as `safeAreaPadding` (so the reader still scrolls under the
  status bar and header), sides as plain padding filled with the page colour.
  **Nothing in a card may read the live safe area**: SwiftUI works it out from where a
  view is on screen, and the viewer moves. That includes `.background(colour)` and
  `.ignoresSafeArea()`, which reach into the safe area the same way: the card's fill,
  wash, mask and hairline are plain views filling its frame (`.background { colour }`). Failed on an iPhone in landscape: reading
  insets from a proxy that ignores the side safe area (it reports none);
  `safeAreaPadding` on the viewer's `NavigationStack` from the window's insets (the
  default screen stopped responding: taps did nothing and the viewer did not move,
  though a drag's haptic fired; 2026-10-16); respecting the side safe area in the
  shell (the inset changed as the viewer slid away from the Dynamic Island, so its
  contents shifted and the text rewrapped; 2026-10-16); the viewer laid out in the
  safe area with its page colour and mask reaching into the Island's strip by
  ignoring it (once moved they fell back to the safe area's edge, so the card was a
  strip short until dragged clear of the Island); and the viewer alone ignoring the
  sides (its contents then overlapped the strip and stretched and jittered as it
  slid; both 2026-10-19); and the layers ignoring the safe area with the viewer's
  fill still `.background(colour)` and its mask `.ignoresSafeArea()` (the padding in
  the Island's strip turned from page colour to the white sidebar once moved;
  2026-10-19).
- **The viewer's bar is the system's toolbar (`ViewerBarHost`)**, in a
  `NavigationStack` inside the card ([ADR-0018](../../docs/architecture/decisions/0018-ios-the-platforms-own-shell-and-toolbar.md)).
  UIKit's bar once recomputed its safe area as the card slid, so the Controls
  button stuck and the text rewrapped (iPhone, landscape, 2026-10-16); it slid
  cleanly on iOS 26 and 27 (2026-11-10). Its last plain-SwiftUI form
  (`ViewerBar`, `ReaderBars`) is at commit `ca2066cd2a`.
- **The sidebar's header has fixed measurements (`BarMetrics`), and its frame
  holds everything drawn in it.** A 44pt glass circle at the top of a 48pt bar (4pt
  beneath), flush under the status bar in portrait and 8pt below the screen's edge
  in landscape (chosen 2026-10-19), so the name is level with the Journeys button;
  the title pill is 44pt too. A first pass copied the old
  toolbar's 54pt bar with centred buttons and a 24pt landscape margin; both sat
  too low. **Bars ignore Text Size** and offer the large content viewer, as iOS's
  own do. The first version used `.controlSize(.large)` glass buttons in a fixed 44pt
  frame (2026-10-19): they grew with Text Size and drew outside the frame, and since
  the frame is what sets the safe area, the soft fade and the tapped line's landing
  stopped short of the buttons, and the buttons sat too high in landscape.
  **To verify on a device:** tap-to-scroll landing, the line kept through a rotation,
  and the fade's depth, in both orientations and at an accessibility Text Size.
- **A Lucide icon is drawn with `ScaledLucide`**, or it ignores Text Size.

**Verified on an iPhone (2026-10-16):** rounded corners through the whole slide,
the sidebar's fade and zoom with no jump, opening and closing by button, edge and
drag. **Not yet checked:** `continue reading` after a force quit
(added 2026-10-16). Android has the same shell since 2026-10-16
([android/FINDINGS.md](../android/FINDINGS.md#reading-shell)).

## iPad and the Duo

**iPad and the iPhone Duo (either display) have the platform's own shell**
(`ReaderShell.splitShell`, 2026-11-10;
[reading-shell.md](../../docs/requirements/reading-shell.md#four-surfaces-one-of-them-always-visible),
[ADR-0018](../../docs/architecture/decisions/0018-ios-the-platforms-own-shell-and-toolbar.md)):
a `NavigationSplitView` whose sidebar is `JourneysPanel`; every other iPhone has
the card. Chosen by device (`besideViewer`): the `.pad` idiom, or a hinge
(`HingeWatch`, `onHingeChange`, iOS 27.1). The split view's own toggle is removed
for the Journeys button (`JourneysButton`), which is in the panel's header while it
is open and in the viewer's bar while it is closed (`viewerJourneys`), so a
minimized bar never hides the way to close the panel. The left-edge swipe is the
split view's own. In one column (`oneColumn`: the Duo's outer display, a narrow
iPad window) the same split view collapses: Journeys its root and the viewer
pushed onto it, as Files does, opening on the viewer (`preferredCompactColumn`).
The system's back button is the way to Journeys there and the viewer's bar has no
Journeys button: hidden, the back button took both back swipes with it; drawn
with the Journeys icon (`setBackIndicatorImage`), iOS 26 ignored it. Each
binding's setter counts only in its own width; unchecked, the outer display opened
on Journeys. Whether it is one column is asked of the split view
(`SplitCollapseWatch`, `UISplitViewController.isCollapsed`), not the size class: an
iPad window still regular in width collapsed. Beside the viewer, Journeys' header is
the split view's toolbar (`JourneysBrand`, the Journeys button), which keeps clear of
an iPad window's controls; on iPhone the zoomed panel draws its own. The sidebar is not a floating glass panel: on this iPadOS (2026-11-10)
Mail's and Notes' are not either.

## The viewer's bar

**The viewer's bar is the system's toolbar, at the top, on every device**
(`ViewerBarHost`). **The title is always `TitlePill`**, the toolbar's shared glass
off behind it. **On iOS 27 the system minimizes it on a scroll down**
(`toolbarMinimizationBehavior(.onScrollDown)`), with the safe area held
(`toolbarMinimizationSafeAreaAdjustment(.disabled)`), so the text never moves;
`.toolbar(.hidden)` gives up the bar's place and stuttered a scroll under way, so
**before iOS 27 it never hides**. Only the navigation bar minimizes (the bottom
bar did not, iPhone), so the bar is at the top on iPhone too. **A tapped line's
scroll drives minimization as a finger's does**, so a short one can leave the bar
part minimized; pausing it with `.never` showed a minimized bar on every tap. The
line lands below the bar's place.

**The status bar always shows.** Passed to the minimization (`.statusBar`, a
placement since iOS 27) it stayed; hidden by our own rule beside the system's bar
the two fell out of step; in Split View on the Duo the app had none of its own,
and hiding it flickered. Nothing reports the bar's minimized state, though the
pill's frame shows it (y 59 to 5 on an iPhone). **Behind the bar and the status
bar, the system's edge effect in its automatic style** (`BaniReaderView`): on iOS
27 a hard band behind the bar while it is up and a soft blur behind the status bar
alone while it is minimized; right on iOS 26 too. A style we set covers the bar's
held place even while it is minimized, and a blur of our own sized to the status
bar blurred nothing (the comment there has what was tried).

## Controls

**Controls' popover closes at the system's pace**: from a toolbar button it morphs
back into the button, nothing public shortens it, and a second tap waits for it.
On the Duo simulator it once opened on either side or not at all (2026-11-10);
not since. Untried if it returns: the `ToolbarItem`'s `matchedTransitionSource`
with the popover attached outside the item.

## Saved settings

Reader font size, pauses, pronunciations and ratio are saved on both platforms under the
same keys: `pauses`, `pronDevanagari`, `pronLatin`, `ratio`. What was last read is
`lastReadId`, `lastReadAt` and `lastReadLine`.
