plugins {
    kotlin("jvm") version "2.1.20"
    // Maven Central takes only signed uploads with sources and javadoc, through its own API.
    // Gradle's own maven-publish does none of that.
    id("com.vanniktech.maven.publish") version "0.35.0"
}

group = "com.shabados"
version = "1.0.0" // x-release-please-version

repositories {
    mavenCentral()
}

dependencies {
    implementation("net.java.dev.jna:jna:5.17.0")
}

sourceSets {
    main {
        kotlin.srcDirs("lib")
        resources.srcDirs("resources")
    }
}

// -Ppackaged runs the smoke test against the jar pack:kotlin made, and the library inside it.
val packaged = providers.gradleProperty("packaged").isPresent
val library = if (packaged) files("../../out/gurmukhi-$version.jar") else sourceSets["main"].output

val smoke by sourceSets.creating {
    kotlin.srcDirs("smoke")
    compileClasspath += library + sourceSets["main"].compileClasspath
    runtimeClasspath += library + configurations["runtimeClasspath"]
}

tasks.register<JavaExec>("runSmoke") {
    dependsOn(tasks.named("compileSmokeKotlin"))
    classpath = smoke.runtimeClasspath
    mainClass.set("SmokeTestKt")
    if (!packaged) systemProperty("jna.library.path", file("../../target/release").absolutePath)
}

mavenPublishing {
    publishToMavenCentral(automaticRelease = true)
    // Without a key, as on a laptop or in a rehearsal, it still builds everything else.
    if (providers.gradleProperty("signingInMemoryKey").isPresent) signAllPublications()

    coordinates("com.shabados", "gurmukhi", version.toString())

    pom {
        name.set("Gurmukhi")
        description.set("Kotlin library for converting, analyzing, and testing Gurmukhi strings")
        url.set("https://github.com/shabados/shabados/tree/main/packages/gurmukhi")
        licenses {
            license {
                name.set("MIT")
                url.set("https://opensource.org/licenses/MIT")
            }
        }
        developers {
            developer {
                id.set("shabados")
                name.set("Shabad OS")
                email.set("team@shabados.com")
            }
        }
        scm {
            url.set("https://github.com/shabados/shabados")
            connection.set("scm:git:https://github.com/shabados/shabados.git")
            developerConnection.set("scm:git:ssh://git@github.com/shabados/shabados.git")
        }
    }
}
