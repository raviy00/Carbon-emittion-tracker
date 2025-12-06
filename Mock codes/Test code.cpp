//Crabon Footprint Tracker Prototype (CFTP) - ESP32 Code

#include <WiFi.h>
#include <HTTPClient.h>
#include <TinyGPS++.h>
#include <MHZ19.h>
#include <ArduinoJson.h>

// NETWORK CONFIGURATION 
const char* ssid = "YOUR_WIFI_NAME";        
const char* password = "YOUR_WIFI_PASSWORD"; 
const char* serverUrl = "http://192.168.1.5:5000/api/data"; 

// SENSOR OBJECTS 
TinyGPSPlus gps;
MHZ19 myMHZ19;
HardwareSerial gpsSerial(2); 
HardwareSerial co2Serial(1); 

//  PIN DEFINITIONS 
#define GPS_RX_PIN 16
#define GPS_TX_PIN 17
#define CO2_RX_PIN 18 
#define CO2_TX_PIN 19 

unsigned long lastSendTime = 0;
const int sendInterval = 5000; 

void setup() {
  Serial.begin(115200);
  
  // Initialize Sensors
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);
  co2Serial.begin(9600, SERIAL_8N1, CO2_RX_PIN, CO2_TX_PIN);
  
  myMHZ19.begin(co2Serial);
  myMHZ19.autoCalibration(false); 

  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected!");
}

void loop() {
  
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

 
  if (millis() - lastSendTime > sendInterval) {
    
    //Read CO2
    int co2ppm = myMHZ19.getCO2();
    int temp = myMHZ19.getTemperature();

    // Get GPS Data 
    float latitude = 0.0;
    float longitude = 0.0;
    
    if (gps.location.isValid()) {
      latitude = gps.location.lat();
      longitude = gps.location.lng();
    } else {
      Serial.println("Waiting for GPS satellite fix...");
    }

    //Create JSON Packet
    StaticJsonDocument<200> doc;
    doc["device_id"] = "CFTP_UNIT_01";
    doc["lat"] = latitude;
    doc["lon"] = longitude;
    doc["co2"] = co2ppm;
    doc["temp"] = temp;

    String jsonOutput;
    serializeJson(doc, jsonOutput);

    //Send to Server
    if(WiFi.status() == WL_CONNECTED){
      HTTPClient http;
      http.begin(serverUrl);
      http.addHeader("Content-Type", "application/json");
      
      int httpResponseCode = http.POST(jsonOutput);
      
      Serial.print("Sending: ");
      Serial.println(jsonOutput);
      Serial.print("Response: ");
      Serial.println(httpResponseCode);
      
      http.end();
    }
    
    lastSendTime = millis();
  }
}


// This code is a prototype for a Carbon Footprint Tracker (Ive palnned to send data for logging using telegram serevers as storage i have idea to make telegram bot... so final code may be have .py codes)