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