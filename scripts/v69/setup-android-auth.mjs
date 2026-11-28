import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

function replaceOnce(source, search, replacement, error) {
  if (!search.test(source)) throw new Error(error);
  return source.replace(search, replacement);
}

/** Apply Google/Firebase requirements to the generated Capacitor 8 Android project. */
export function configureAndroidAuth(root = repoRoot) {
  const androidDir = path.join(root, 'android-app', 'android');
  const configPath = path.join(root, 'android-app', 'google-services.json');
  const capacitor = JSON.parse(readFileSync(path.join(root, 'android-app', 'capacitor.config.json'), 'utf8'));
  const google = JSON.parse(readFileSync(configPath, 'utf8'));
  const client = google.client?.find(item => item.client_info?.android_client_info?.package_name === capacitor.appId);
  if (!client) throw new Error(`La configuración de Firebase no corresponde a ${capacitor.appId}.`);

  const rootGradlePath = path.join(androidDir, 'build.gradle');
  let rootGradle = readFileSync(rootGradlePath, 'utf8');
  if (!rootGradle.includes('com.google.gms:google-services:')) {
    rootGradle = replaceOnce(
      rootGradle,
      /(buildscript\s*\{[\s\S]*?dependencies\s*\{)/,
      "$1\n        classpath 'com.google.gms:google-services:4.4.4'",
      'Falta el bloque buildscript.dependencies de Gradle.',
    );
    writeFileSync(rootGradlePath, rootGradle);
  }

  const appGradlePath = path.join(androidDir, 'app', 'build.gradle');
  let appGradle = readFileSync(appGradlePath, 'utf8');
  if (!appGradle.includes("apply plugin: 'com.google.gms.google-services'")) {
    appGradle = appGradle.trimEnd() + "\napply plugin: 'com.google.gms.google-services'\n";
  }
  // A fresh Capacitor build can use a different generated debug key every run.
  // Force Gradle to use the one cached by CI and registered in Firebase.
  if (!appGradle.includes('ANIME_RIFT_FIXED_DEBUG_SIGNING')) {
    appGradle += `
      // ANIME_RIFT_FIXED_DEBUG_SIGNING
      android {
        signingConfigs {
          debug {
            storeFile file(System.getenv('HOME') + '/.android/debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
          }
        }
        buildTypes {
          debug {
            signingConfig signingConfigs.debug
          }
        }
      }
    `;
  }
  writeFileSync(appGradlePath, appGradle);

  const variablesPath = path.join(androidDir, 'variables.gradle');
  let variables = readFileSync(variablesPath, 'utf8');
  if (!variables.includes('rgcfaIncludeGoogle')) {
    variables = replaceOnce(
      variables,
      /ext\s*\{/,
      "ext {\n    rgcfaIncludeGoogle = true\n    androidxCredentialsVersion = '1.3.0'",
      'No se encuentra ext en variables.gradle.',
    );
    writeFileSync(variablesPath, variables);
  }

  copyFileSync(configPath, path.join(androidDir, 'app', 'google-services.json'));
  return { packageName: capacitor.appId, projectId: google.project_info?.project_id };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = configureAndroidAuth();
  console.log(`Firebase preparado para ${result.packageName} (${result.projectId}).`);
}
