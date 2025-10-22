# 🤖 Detox - Guía Completa de End-to-End Testing

## ¿Qué es Detox?

**Detox** es un framework de testing End-to-End (E2E) desarrollado por **Wix** específicamente para aplicaciones móviles React Native y nativas. Permite automatizar la interacción con la aplicación simulando el comportamiento real de un usuario.

## 🎯 ¿Por qué usar Detox?

### Ventajas principales:
- **Gray Box Testing**: Acceso tanto a la capa nativa como a JavaScript
- **Sincronización automática**: Espera inteligentemente por operaciones asíncronas
- **Detección de elementos avanzada**: Encuentra elementos por texto, testID, tipo, etc.
- **Cross-platform**: Funciona en iOS y Android
- **Integración CI/CD**: Compatible con sistemas de integración continua
- **Debugging**: Herramientas para debuggear tests fallidos

### Comparación con otras herramientas:
| Característica | Detox | Appium | Espresso/XCUITest |
|---|---|---|---|
| React Native | ✅ Nativo | ⚠️ Limitado | ❌ No |
| Sincronización | ✅ Automática | ❌ Manual | ✅ Automática |
| Cross-platform | ✅ iOS/Android | ✅ iOS/Android | ❌ Separado |
| Performance | ✅ Rápido | ⚠️ Lento | ✅ Rápido |

## 🏗️ Arquitectura de Detox

```
┌─────────────────┐    WebSocket    ┌──────────────────┐
│   Test Runner   │◄──────────────►│   Native App     │
│   (JavaScript)  │                │   (iOS/Android)  │
└─────────────────┘                └──────────────────┘
        │                                   │
        │                                   │
    ┌───▼────┐                         ┌────▼────┐
    │ Jest/  │                         │ Native  │
    │ Mocha  │                         │ Drivers │
    └────────┘                         └─────────┘
```

### Componentes principales:

1. **Test Runner (JavaScript)**:
   - Ejecuta los tests escritos en JavaScript
   - Maneja la lógica de testing y aserciones
   - Comunica con la app nativa vía WebSocket

2. **Native App**:
   - Aplicación instrumentada para testing
   - Incluye drivers nativos de Detox
   - Responde a comandos del test runner

3. **Detox CLI**:
   - Herramientas de línea de comandos
   - Manejo de builds y ejecución de tests
   - Configuración de dispositivos y emuladores

## ⚙️ Configuración de Detox

### Estructura de archivos:

```
proyecto/
├── .detoxrc.js           # Configuración principal
├── package.json          # Scripts y dependencias
├── e2e/                  # Tests End-to-End
│   ├── jest.config.js   # Configuración Jest
│   └── *.test.js        # Archivos de test
└── android/             # Configuración Android
    ├── build.gradle     # Repositorios
    ├── app/build.gradle # Dependencias
    ├── settings.gradle  # Inclusión Detox
    └── app/src/androidTest/
        └── DetoxTest.java # Runner nativo
```

### `.detoxrc.js` - Configuración principal:

```javascript
module.exports = {
  testRunner: {
    args: {
      '$0': 'jest',
      config: 'e2e/jest.config.js'
    },
    jest: {
      setupTimeout: 120000
    }
  },
  apps: {
    'android.debug': {
      type: 'android.apk',
      binaryPath: 'android/app/build/outputs/apk/debug/app-debug.apk',
      build: 'cd android && ./gradlew assembleDebug assembleAndroidTest',
      reversePorts: [8081, 19000, 19001, 19002]
    }
  },
  devices: {
    emulator: {
      type: 'android.emulator',
      device: {
        avdName: 'TU_EMULADOR'
      }
    }
  },
  configurations: {
    'android.emu.debug': {
      device: 'emulator',
      app: 'android.debug'
    }
  }
};
```

## 📱 Configuración Android específica

### 1. `android/build.gradle`:
```gradle
allprojects {
    repositories {
        google()
        mavenCentral()
        maven { url "https://www.jitpack.io" }  // Necesario para Detox
    }
}
```

### 2. `android/app/build.gradle`:
```gradle
android {
    defaultConfig {
        testInstrumentationRunner 'androidx.test.runner.AndroidJUnitRunner'
    }
}

dependencies {
    androidTestImplementation('com.wix:detox:+')
}
```

### 3. `android/settings.gradle`:
```gradle
include ':detox'
project(':detox').projectDir = new File(rootProject.projectDir, '../node_modules/detox/android/detox')
```

### 4. `DetoxTest.java`:
```java
@RunWith(AndroidJUnit4.class)
@LargeTest
public class DetoxTest {
    @Rule
    public ActivityTestRule<MainActivity> mActivityRule = new ActivityTestRule<>(MainActivity.class);

    @Test
    public void runDetoxTests() {
        DetoxConfig detoxConfig = new DetoxConfig();
        detoxConfig.idlePolicyConfig.masterTimeoutSec = 90;
        detoxConfig.rnContextLoadTimeoutSec = 180;
        Detox.runTests(mActivityRule, detoxConfig);
    }
}
```

## 🧪 Escribiendo Tests

### Estructura básica:
```javascript
describe('Mi App', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should login successfully', async () => {
    await element(by.id('username-input')).typeText('user');
    await element(by.id('password-input')).typeText('pass');
    await element(by.id('login-button')).tap();
    await expect(element(by.text('Welcome'))).toBeVisible();
  });
});
```

### Selectores disponibles:
```javascript
// Por testID (recomendado)
by.id('my-test-id')

// Por texto
by.text('Login')
by.label('Username')

// Por tipo de componente
by.type('RCTImageView')

// Combinaciones
by.id('button').and(by.text('Submit'))
```

### Acciones principales:
```javascript
// Interacciones básicas
await element(by.id('button')).tap();
await element(by.id('input')).typeText('hello');
await element(by.id('input')).clearText();

// Gestos
await element(by.id('scrollview')).scroll(200, 'down');
await element(by.id('item')).swipe('left');

// Aserciones
await expect(element(by.id('title'))).toBeVisible();
await expect(element(by.id('input'))).toHaveText('expected');
await expect(element(by.id('button'))).toBeNotVisible();
```

## 🔧 TestIDs en React Native

### Buenas prácticas:
```javascript
// ✅ Correcto - testID específico y descriptivo
<TextInput 
  testID="login-username-input"
  placeholder="Username" 
/>

// ✅ Correcto - jerarquía clara
<View testID="login-form">
  <TextInput testID="username-input" />
  <TextInput testID="password-input" />
  <TouchableOpacity testID="submit-button">
    <Text>Login</Text>
  </TouchableOpacity>
</View>

// ❌ Incorrecto - testID genérico
<TextInput testID="input" />

// ❌ Incorrecto - sin testID
<TouchableOpacity onPress={handleLogin}>
  <Text>Login</Text>
</TouchableOpacity>
```

## 🚀 Flujo de trabajo típico

### 1. Desarrollo:
```bash
# Desarrollo normal de la app
npm run android

# Agregar testIDs a componentes
# Escribir tests en e2e/
```

### 2. Testing:
```bash
# Compilar versión de testing
npm run detox:build

# Ejecutar tests
npm run detox:test

# Debug de tests fallidos
npm run detox:test -- --loglevel trace
```

### 3. CI/CD:
```yaml
# GitHub Actions ejemplo
- name: Build Detox
  run: npm run detox:build

- name: Run Detox Tests
  run: npm run detox:test
```

## 🐛 Debugging y Troubleshooting

### Logs útiles:
```bash
# Logs detallados
npx detox test --loglevel trace

# Logs de dispositivo
npx detox test --record-logs all

# Screenshots en fallos
npx detox test --take-screenshots failing
```

### Problemas comunes:

#### 1. **Timeout errors**:
```javascript
// Aumentar timeouts en jest.config.js
module.exports = {
  testTimeout: 120000,
  setupFilesAfterEnv: ['./init.js']
};
```

#### 2. **Elementos no encontrados**:
```javascript
// Esperar a que aparezca el elemento
await waitFor(element(by.id('async-element')))
  .toBeVisible()
  .withTimeout(5000);
```

#### 3. **Sincronización**:
```javascript
// Deshabilitar sincronización temporal
await device.disableSynchronization();
await element(by.id('manual-element')).tap();
await device.enableSynchronization();
```

## 📊 Métricas y Reportes

### Configuración de reportes:
```javascript
// jest.config.js
module.exports = {
  reporters: [
    'default',
    ['jest-html-reporter', {
      pageTitle: 'Test Report',
      outputPath: './test-report.html'
    }]
  ]
};
```

### Captura de evidencias:
```javascript
// En tests
afterEach(async () => {
  if (currentTest.failed) {
    await device.takeScreenshot(`${currentTest.title}-failed`);
  }
});
```

## 🎯 Mejores prácticas

### 1. **Diseño de tests**:
- Tests independientes y aislados
- Datos de prueba consistentes
- Cleanup después de cada test

### 2. **Organización**:
- Page Object Pattern para pantallas complejas
- Helper functions para acciones comunes
- Configuración centralizada

### 3. **Performance**:
- Usar `device.reloadReactNative()` en lugar de reinstalar
- Reutilizar elementos cuando sea posible
- Evitar waits innecesarios

### 4. **Mantenimiento**:
- testIDs descriptivos y consistentes
- Documentación de casos de prueba
- Revisión regular de tests obsoletos

## 📚 Recursos adicionales

- **Documentación oficial**: https://github.com/wix/Detox
- **API Reference**: https://wix.github.io/Detox/docs/api/
- **Ejemplos**: https://github.com/wix/Detox/tree/master/examples
- **Community**: https://discord.gg/SNpn5sn

## 💡 Conclusión

Detox es una herramienta poderosa para garantizar la calidad de aplicaciones React Native mediante testing automatizado. Su integración nativa con React Native y capacidades de sincronización automática lo convierten en la opción ideal para testing E2E en el ecosistema móvil.

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** (v16 o superior)
- **Java Development Kit (JDK)** (v11 o superior)
- **Android Studio** con Android SDK
- **Android Emulator** configurado
- **React Native CLI** (`npm install -g @react-native-community/cli`)

### Configuración del entorno Android

1. **Variables de entorno** (agregar al PATH):
```bash
ANDROID_HOME=C:\Users\[Usuario]\AppData\Local\Android\Sdk
JAVA_HOME=C:\Program Files\Java\jdk-[version]
```

2. **Verificar instalación**:
```bash
adb --version
java -version
```

### Instalación del proyecto

1. **Clonar el repositorio** (o descargar):
```bash
git clone [url-del-repo]
cd LoginApp
```

2. **Instalar dependencias**:
```bash
npm install
```

3. **Configurar emulador** (modificar `.detoxrc.js` si es necesario):
```javascript
// Cambiar el avdName por tu emulador
avdName: 'TU_EMULADOR_AQUI'
```

## 🎮 Uso de la aplicación

### Ejecutar la app en desarrollo

```bash
# Iniciar Metro bundler
npm start

# En otra terminal, ejecutar en Android
npm run android
```

### Ejecutar tests E2E con Detox

```bash
# 1. Compilar la app para testing
npm run detox:build

# 2. Ejecutar los tests (asegurate de tener emulador corriendo)
npm run detox:test

# 3. Limpiar caché si hay problemas
npm run detox:clean
```

## 📱 Funcionalidades de la App

### Pantalla de Login
- **Campo Usuario**: Input de texto para username
- **Campo Contraseña**: Input de texto con ocultación
- **Botón "Iniciar Sesión"**: Muestra alerta con usuario ingresado
- **Botón "Registrarse"**: Muestra alerta de redirección

### TestIDs para Detox
- `username-input`: Campo de usuario
- `password-input`: Campo de contraseña
- `login-button`: Botón de login
- `register-button`: Botón de registro

## 🧪 Tests E2E incluidos

1. **Verificación de elementos**: Comprueba que todos los componentes sean visibles
2. **Interacción con inputs**: Prueba escritura en campos de texto
3. **Funcionalidad de botones**: Verifica respuesta a toques
4. **Limpieza de campos**: Prueba limpiar y reescribir texto
5. **Flujo completo**: Test de interacciones múltiples

## 📁 Estructura del proyecto

```
LoginApp/
├── android/                     # Configuración Android
│   ├── app/
│   │   ├── build.gradle        # Configuración Detox
│   │   └── src/androidTest/    # Tests de instrumentación
│   ├── build.gradle            # Repositorios del proyecto
│   └── settings.gradle         # Inclusión de Detox
├── e2e/                        # Tests End-to-End
│   ├── jest.config.js         # Configuración Jest para E2E
│   └── starter.test.js        # Tests de la aplicación
├── App.tsx                     # Componente principal
├── .detoxrc.js                # Configuración Detox
└── package.json               # Scripts y dependencias
```

## 🔧 Scripts disponibles

```bash
npm start          # Iniciar Metro bundler
npm run android    # Ejecutar en Android
npm run lint       # Ejecutar ESLint
npm test           # Ejecutar tests unitarios

# Scripts de Detox
npm run detox:build  # Compilar app para testing
npm run detox:test   # Ejecutar tests E2E
npm run detox:clean  # Limpiar caché de Detox
```

## ⚠️ Troubleshooting

### Error: No emulator found
- Verificar que el emulador esté ejecutándose: `adb devices`
- Confirmar que el `avdName` en `.detoxrc.js` coincida con tu emulador

### Error: Build failed
- Limpiar proyecto: `cd android && ./gradlew clean`
- Verificar variables de entorno ANDROID_HOME y JAVA_HOME

### Error: Detox timeout
- Aumentar timeouts en `DetoxTest.java`
- Verificar que Metro bundler no esté corriendo durante tests

### Error: SSL/Certificate issues
- Configurar proxy corporativo si es necesario
- Verificar conectividad a repositorios Maven

## 📚 Más información

- [Documentación oficial de Detox](https://github.com/wix/Detox)
- [React Native Testing](https://reactnative.dev/docs/testing-overview)
- [Android Testing](https://developer.android.com/training/testing)

## 👥 Contribuir

1. Fork del proyecto
2. Crear branch para feature: `git checkout -b feature/nueva-funcionalidad`
3. Commit de cambios: `git commit -m 'Agregar nueva funcionalidad'`
4. Push al branch: `git push origin feature/nueva-funcionalidad`
5. Crear Pull Request

## 📄 Licencia

Este proyecto es para fines educativos y de demostración.

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
