describe('Login App E2E Test', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should show login screen on app launch', async () => {
    //Verificar que el titulo de la app sea visible
    await expect(elemjent(by.text('username-input'))).toBeVisible();
    await expect(element(by.id('password-input'))).toBeVisible();
    await expect(element(by.id('login-button'))).toBeVisible();
    await expect(element(by.id('register-button'))).toBeVisible();
  });

  it('should allow typing in username and password fields', async () => {
    //Escribir en el campo de usuario
    await element(by.id('username-input')).typeText('testuser');
    //Escribir en el campo de contrasena
    await element(by.id('password-input')).typeText('password123');
    
    //Verificar que los campos contienen el texto ingresado
    await expect(element(by.id('username-input'))).toHaveText('testuser');
    await expect(element(by.id('password-input'))).toHaveText('password123');
  });

  it('hsould show alert when login button is pressed', async() => {
    //Llenar los campos
    await element(by.id('username-input')).typeText('testuser');
    await element(by.id('password-input')).typeText('password123');
    
    //Presiona el boton de Login
    await element(by.id('login-button')).tap();

    //Verifica que aparece la alerta
    //Nota: Las alertas nativas son dificiles de testear en Detox
    //Este test verifica que el boton es precionado
    await expect(element(by.text('Login pressed'))).toBeVisible();
  });
it('should show alert when register button is pressed', async () => {
    // Presionar el botón de registro
    await element(by.id('register-button')).tap();
    
    // Verificar que el botón sigue visible después del tap
    await expect(element(by.id('register-button'))).toBeVisible();
  });

  it('should clear fields and allow new input', async () => {
    // Escribir texto inicial
    await element(by.id('username-input')).typeText('user1');
    await element(by.id('password-input')).typeText('pass1');
    
    // Limpiar los campos
    await element(by.id('username-input')).clearText();
    await element(by.id('password-input')).clearText();
    
    // Escribir nuevo texto
    await element(by.id('username-input')).typeText('user2');
    await element(by.id('password-input')).typeText('pass2');
    
    // Verificar el nuevo contenido
    await expect(element(by.id('username-input'))).toHaveText('user2');
    await expect(element(by.id('password-input'))).toHaveText('pass2');
  });

  it('should handle multiple interactions correctly', async () => {
    // Test de flujo completo
    await element(by.id('username-input')).typeText('admin');
    await element(by.id('password-input')).typeText('admin123');
    await element(by.id('login-button')).tap();
    
    // Limpiar y probar registro
    await element(by.id('username-input')).clearText();
    await element(by.id('password-input')).clearText();
    await element(by.id('username-input')).typeText('newuser');
    await element(by.id('password-input')).typeText('newpass');
    await element(by.id('register-button')).tap();
    
    // Verificar estado final
    await expect(element(by.id('username-input'))).toHaveText('newuser');
    await expect(element(by.id('password-input'))).toHaveText('newpass');
  });


});
