#pragma once
#include <stdint.h>
#include <string.h>
inline void wavHeader(uint8_t* h,uint32_t n){
 const uint8_t fmt[44]={'R','I','F','F',0,0,0,0,'W','A','V','E','f','m','t',' ',16,0,0,0,1,0,1,0,128,62,0,0,0,125,0,0,2,0,16,0,'d','a','t','a',0,0,0,0};
 memcpy(h,fmt,44);
 for(int i=0;i<4;i++){h[4+i]=(n+36)>>(i*8);h[40+i]=n>>(i*8);}
}
