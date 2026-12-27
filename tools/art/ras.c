#include <math.h>
/* P: n*3 points (x,y,z) z larger = closer */
void ras(int n,const float*P,int W,int H,float*Z,int*I,float*A,float*B){
 for(int t=0;t<n;t++){const float*a=P+t*9,*b=a+3,*c=a+6;float D=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(fabsf(D)<1e-9f)continue;
  float x0=fminf(a[0],fminf(b[0],c[0])),x1=fmaxf(a[0],fmaxf(b[0],c[0])),y0=fminf(a[1],fminf(b[1],c[1])),y1=fmaxf(a[1],fmaxf(b[1],c[1]));
  int X0=(int)ceilf(x0),X1=(int)floorf(x1),Y0=(int)ceilf(y0),Y1=(int)floorf(y1);if(X0<0)X0=0;if(Y0<0)Y0=0;if(X1>=W)X1=W-1;if(Y1>=H)Y1=H-1;float k=1/D;
  for(int y=Y0;y<=Y1;y++)for(int x=X0;x<=X1;x++){float u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))*k,v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))*k;if(u<-1e-5f||v<-1e-5f||u+v>1.00001f)continue;
   float z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]);int i=y*W+x;if(z>Z[i]){Z[i]=z;I[i]=t;A[i]=u;B[i]=v;}}}}
