// XIAO ESP32S3 Sense, Arduino-ESP32 3.x, OPI PSRAM.
// GPIO21 is both active-low user LED and SD chip select.
// No SPI traffic during capture. Never use with another SPI peripheral.
#include <ESP_I2S.h>
#include <SD.h>
#include <SPI.h>
#include "Wav.h"
constexpr int keyPin=0,cs=21;
constexpr size_t limitBytes=32000*30;
uint8_t* pcm=nullptr;
void blinkStatus(int n){
  for(int i=0;i<n;i++){digitalWrite(cs,LOW);delay(120);digitalWrite(cs,HIGH);delay(170);}
}
int mode=0;
const char tags[]="VID";
bool saveClip(size_t n){
  char path[24],tmp[24];
  for(int i=1;i<=9999;i++){
    snprintf(path,sizeof(path),"/%c%04d.WAV",tags[mode],i);
    snprintf(tmp,sizeof(tmp),"/%c%04d.TMP",tags[mode],i);
    if(SD.exists(path)||SD.exists(tmp)) continue;
    File f=SD.open(tmp,FILE_WRITE);
    if(!f)return false;
    uint8_t h[44];wavHeader(h,n);
    bool ok=f.write(h,44)==44 && f.write(pcm,n)==n;
    f.flush();ok=ok && f.size()==n+44 && !f.getWriteError();f.close();
    return ok && SD.rename(tmp,path);
  }
  return false;
}
void setup(){
  pinMode(keyPin,INPUT_PULLUP);pinMode(cs,OUTPUT);digitalWrite(cs,HIGH);
  if(psramFound())pcm=(uint8_t*)ps_malloc(limitBytes);
  while(!pcm){blinkStatus(5);delay(1600);}
  while(!digitalRead(keyPin))delay(20);
  blinkStatus(1);
}
void loop(){
  delay(30);if(digitalRead(keyPin))return;
  delay(45);if(digitalRead(keyPin))return;
  unsigned long start=millis();
  while(!digitalRead(keyPin) && millis()-start<450) delay(10);
  if(digitalRead(keyPin)){
    mode=(mode+1)%3;
    blinkStatus(mode+1);
    delay(150);
    return;
  }
  I2SClass mic;
  mic.setPinsPdmRx(42,41);
  size_t n=0;
  digitalWrite(cs,LOW);
  bool ok=mic.begin(I2S_MODE_PDM_RX,16000,I2S_DATA_BIT_WIDTH_16BIT,I2S_SLOT_MODE_MONO);
  if(ok){
    while(!digitalRead(keyPin) && n<limitBytes){
      size_t got=mic.readBytes((char*)pcm+n,320);
      if(got!=320){ok=false;break;}
      n+=got;
    }
    mic.end();
  }
  digitalWrite(cs,HIGH);
  ok=ok && n>=3200 && SD.begin(cs);
  if(ok){ok=saveClip(n);SD.end();}
  memset(pcm,0,n);
  delay(400);blinkStatus(ok?2:5);
  while(!digitalRead(keyPin))delay(20);
  delay(100);
}
