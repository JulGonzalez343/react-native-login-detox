/**
 * DetoxTest.java - Archivo de configuración principal para Detox en Android
 * 
 * FUNCIONALIDAD:
 * - Actúa como puente entre los tests de Detox (JavaScript) y la aplicación Android nativa
 * - Configura el runner de instrumentación de Android para ejecutar tests E2E
 * - Define timeouts y políticas de espera para sincronización con React Native
 * 
 * COMPONENTES PRINCIPALES:
 * 1. ActivityTestRule: Controla el ciclo de vida de MainActivity durante los tests
 * 2. DetoxConfig: Configuración de timeouts para diferentes estados de la app
 * 3. Detox.runTests(): Método principal que ejecuta todos los tests JavaScript
 * 
 * PROCESO DE EJECUCIÓN:
 * 1. Android Test Runner lanza este archivo como instrumentación
 * 2. Se inicia MainActivity con configuraciones específicas para testing
 * 3. Detox establece comunicación WebSocket con el servidor de tests
 * 4. Los tests JavaScript (e2e/*.test.js) se ejecutan remotamente
 * 5. Las acciones se traducen y ejecutan en la UI nativa de Android
 * 
 * TIMEOUTS CONFIGURADOS:
 * - masterTimeoutSec (90s): Timeout general para operaciones de Detox
 * - idleResourceTimeoutSec (60s): Tiempo de espera para recursos inactivos
 * - rnContextLoadTimeoutSec: Tiempo para cargar contexto RN (180s debug, 60s release)
 */
package com.loginapp;

import com.wix.detox.Detox;
import com.wix.config.DetoxConfig;

import org.junit.Rule;
import org.junit.Test;
import org.junit.runner.RunWith;

import androidx.test.ext.junit.runners.AndroidJUnit4;
import androidx.test.filters.LargeTest;
import androidx.test.rule.ActivityTestRule;

@RunWith(AndroidJUnit4.class)
@LargeTest
public class DetoxTest{
    @Rule 
    public ActivityTestRule<MainActivity> mActivityRule = new ActivityTestRule<>(MainActivity.class);   

    @Test
    public void runDetoxTest(){
        DetoxConfig detoxConrfig = new DetoxConfig();
        detoxConfig.idlePolicyConfig.masterTimeoutSec = 90;
        detoxConfig.idlePolicyConfig.idleResourceTimeoutSec = 60;
        detoxConfig.rnContextLoadTimeoutSec = (com.loginapp.BuildConfig.DEBUG ? 180 : 60);

        Detox.runTests(mActivityRule, detoxConfig);
    }
}