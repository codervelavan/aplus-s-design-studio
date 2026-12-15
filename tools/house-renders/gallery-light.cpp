// Offline diffuse lighting for the two plaster rooms. Units are metres.
// The only run-time texture is irradiance, not a baked camera path.
#include <algorithm>
#include <array>
#include <cmath>
#include <fstream>
#include <iostream>
#include <vector>
#include <string>
using namespace std;

struct V {
  float a[3]{};
  float& operator[](int i){return a[i];}
  float operator[](int i)const{return a[i];}
  V operator+(V q)const{return {a[0]+q[0],a[1]+q[1],a[2]+q[2]};}
  V operator-(V q)const{return {a[0]-q[0],a[1]-q[1],a[2]-q[2]};}
  V operator*(float q)const{return {a[0]*q,a[1]*q,a[2]*q};}
  float dot(V q)const{return a[0]*q[0]+a[1]*q[1]+a[2]*q[2];}
};
struct Flux {
  float sky=0, lamp=0;
  Flux operator*(float f)const{return {sky*f,lamp*f};}
  Flux operator+(Flux q)const{return {sky+q.sky,lamp+q.lamp};}
  Flux& operator+=(Flux q){return *this=*this+q;}
};
struct Tile {int x=0,y=0,w=0,h=0;};
struct Face {
  int w=0,h=0;
  Tile dst;
  vector<Flux> cache,next,direct;
};
struct Box {
  V center,size,lo,hi;
  float color;
  bool moving;
  string id;
  Face side[6];
};
vector<Box> room;
int width,height,quality,shutter;
const float pi=3.14159265;
float sat(float q){return clamp(q,0.f,1.f);}
float smooth(float x,float a,float b){float t=sat((x-a)/(b-a));return t*t*(3-2*t);}
float fract(float x){return x-floorf(x);}
unsigned hash32(unsigned x){
  x^=x>>16;x*=0x7feb352d;x^=x>>15;x*=0x846ca68b;x^=x>>16;
  return x;
}
float noise(unsigned x){return (hash32(x)&0xffff)*.0000152587890625f;}
struct Hit {float distance;int box,side;};
vector<int> ids;
inline Hit trace(const V p,const V d,int self,float maxDist=100.f,bool sun=false) {
  const V inv={1/(d[0]+1e-13f),1/(d[1]+1e-13f),1/(d[2]+1e-13f)};
  int hit=-1,side=0;
  for(int i:ids){
    if(i==self || (sun && i<10))continue;
    const auto &b=room[i];
    float a=(b.lo[0]-p[0])*inv[0],z=(b.hi[0]-p[0])*inv[0];
    const float tx=min(a,z),xx=max(a,z);
    a=(b.lo[1]-p[1])*inv[1];z=(b.hi[1]-p[1])*inv[1];
    const float ty=min(a,z),xy=max(a,z);
    const float near2=max(tx,ty),far2=min(xx,xy);
    if(near2>far2 || near2>maxDist || far2<.0002f)continue;
    a=(b.lo[2]-p[2])*inv[2];z=(b.hi[2]-p[2])*inv[2];
    const float tz=min(a,z),xz=max(a,z);
    const float t=max(near2,tz);
    if(t<.0002f || t>=maxDist || t>min(far2,xz))continue;
    const int axis=(tz>=near2?2:(ty>=tx?1:0));
    side=axis*2+(d[axis]>0);
    hit=i;maxDist=t;
  }
  return {maxDist,hit,side};
}
V normal(int f){V n;n[f/2]=f%2?-1:1;return n;}
V surface(int i,int f,float u,float v) {
  const Box &b=room[i];
  int a=f/2,j=(a+1)%3,k=(a+2)%3;
  V p=b.center;
  p[a]+=(f%2?-1:1)*(.5f*b.size[a]+.0015f);
  p[j]+=(u-.5f)*b.size[j];p[k]+=(v-.5f)*b.size[k];
  return p;
}
// Horizontal skylights, two linear wall washers, a light well in the
// sculpture and the concealed soffit in the passage.
struct Emitter {V c; float w,d; Flux power;};
const Emitter emitters[]={
  {{-4.35f,11.36f,3.9f},4.9f,10.f,{3.6f,0}},
  {{-2.9f,10.91f,-1.13f},7.2f,.78f,{1.7f,0}},
  {{-7.4f,6.5f,2.1f},.85f,6.f,{3.45f,0}},
  {{-2.53f,5.16f,-7.96f},4.9f,4.8f,{2.95f,0}},
  {{1.82f,5.12f,-12.53f},3.56f,.46f,{2.1f,3.15f}},
  {{1.85f,5.15f,-7.9f},2.2f,2.2f,{.65f,2.65f}},
  {{1.88f,2.76f,-1.19f},1.95f,.23f,{0,23.f}},
  {{1.88f,2.76f,-3.61f},1.99f,.12f,{0,14.f}},
  {{.61f,6.99f,-.57f},1.13f,.37f,{0,25.f}},
  {{-2.07f,6.39f,1.09f},1.82f,.2f,{0,4.5f}},
  {{-1.51f,2.41f,1.53f},1.68f,.22f,{0,3.2f}},
  {{2.3f,2.57f,.64f},1.63f,.17f,{0,6.2f}},
};
Flux direct(V p,int i,int f,bool empty,int count,int seed){
  Flux sum{.026f,0};
  const auto n=normal(f);
  for(const auto &light:emitters) {
    if((empty&& !light.power.sky) || light.c[1]<p[1] ||
       ((light.c[2]<-4)!=(p[2]<-2.2f) && abs(p[2]-light.c[2])>3))continue;
    const V centre=light.c-p;
    if(n.dot(centre)<-.5f*(light.w+light.d))continue;
    float total=0, phase=noise(seed);
    for(int j=0;j<count;j++){
      V l=centre;
      l[0]+=light.w*((j+.5f)/count-.5f);
      l[2]+=light.d*(fract(phase+j*.61803399f)-.5f);
      const float cosine=n.dot(l);
      if(cosine<=0)continue;
      if(trace(p,l,i,1).box>=0)continue;
      float r2=l.dot(l)+.002f;
      total+=cosine*l[1]/(r2*r2);
    }
    sum+=light.power*(total*light.w*light.d/(pi*count));
  }
  return sum;
}
float sunLight(V p,int i,int f,int count,int seed){
  const V l={-1,.94f,-.39f};
  const float cosine=normal(f).dot(l)*.7f;
  if(cosine<=0)return 0;
  const float x=p[0],y=p[1],z=p[2];
  const float e=z-.39f*x;
  // The bands from the high side slots run across the floor and up the far wall.
  const float sun=smooth(e,-.42f,-.24f)*(1-smooth(e,1.8f,1.97f))+
    .84f*smooth(e,2.25f,2.34f)*(1-smooth(e,2.59f,2.68f));
  const float shaft=(sun*(1-smooth(x+y/.94f,7.2f,7.39f))+
    .56f*(1-smooth(abs(e+9.9f),1.42f,1.55f))*(1-smooth(x+y/.94f,3.8f,4.0f)));
  if(shaft<.0001f)return 0;
  int visible=0;
  for(int j=0;j<count;j++){
    V d=l;
    d[1]+=(noise(seed+j*101)-.5f)*.039f;
    d[2]+=(noise(seed+j*953)-.5f)*.039f;
    if(trace(p,d,i,100.f,true).box<0)visible++;
  }
  return cosine*3.85f*shaft*visible/count;
}

Flux sample(int i,int f,V p,bool outgoing) {
  const auto &b=room[i]; const auto &s=b.side[f];
  if(!s.w)return {.12f,0};
  auto &src=outgoing?s.cache:s.direct;
  int u=(f/2+1)%3,v=(f/2+2)%3;
  float x=clamp((p[u]-b.lo[u])/b.size[u]*s.w-.5f,0.f,s.w-1.001f);
  float y=clamp((p[v]-b.lo[v])/b.size[v]*s.h-.5f,0.f,s.h-1.001f);
  int at=int(y)*s.w+int(x);x=fract(x);y=fract(y);
  return (src[at]*(1-x)+src[at+1]*x)*(1-y)+(src[at+s.w]*(1-x)+src[at+s.w+1]*x)*y;
}
Flux gather(int i,int f,V p,int count,int seed){
  const int a=f/2,u=(a+1)%3,v=(a+2)%3;
  const float angle=noise(seed);
  Flux sum;
  for(int j=0;j<count;j++){
    const float r2=(j+.5f)/count, r=sqrtf(r2),phase=(j*.61803398875f+angle)*2*pi;
    V d;
    d[a]=(f%2?-1:1)*sqrtf(1-r2);
    d[u]=r*cosf(phase);d[v]=r*sinf(phase);
    auto hit=trace(p,d,i);
    if(hit.box<0)continue;
    sum+=sample(hit.box,hit.side,p+d*hit.distance,true)*room[hit.box].color;
  }
  return sum*(1.f/count);
}
struct Row{int i,f,y;};
vector<unsigned char> pixels;
unsigned char encode(float value) {
  return (unsigned char)roundf(255*sat(powf(max(0.f,value)*.19f,.42f)));
}
void bake(bool empty){
  ids.clear();
  vector<Row>low,high;
  for(int i=0;i<int(room.size());i++){
    auto &b=room[i];
    if(empty ? (b.moving || b.id=="jamb" || b.id=="lining" || b.id=="soffit") : i==shutter)continue;
    ids.push_back(i);
    for(int f=0;f<6;f++){
      auto &s=b.side[f];
      if(!s.dst.w)continue;
      const float ppm=(i<=5 ? 6.f : 10.f);
      s.w=max(3,int(b.size[(f/2+1)%3]*ppm));
      s.h=max(3,int(b.size[(f/2+2)%3]*ppm));
      s.cache.resize(s.w*s.h);s.next.resize(s.w*s.h);s.direct.resize(s.w*s.h);
      for(int y=0;y<s.h;y++)low.push_back({i,f,y});
      for(int y=0;y<s.dst.h;y++)high.push_back({i,f,y});
    }
  }
  cout<<"Light transport: "<<(empty?"empty":"assembled")<<endl;
  #pragma omp parallel for schedule(dynamic,4)
  for(int k=0;k<int(low.size());k++){
    const auto [i,f,y]=low[k];auto &s=room[i].side[f];
    for(int x=0;x<s.w;x++){
      V p=surface(i,f,(x+.5f)/s.w,(y+.5f)/s.h);
      int at=y*s.w+x;
      s.direct[at]=direct(p,i,f,empty,quality*2,at+31);
      s.cache[at]=s.direct[at]+Flux{sunLight(p,i,f,10,at),0};
    }
  }
  for(int bounce=0;bounce<3;bounce++){
    #pragma omp parallel for schedule(dynamic,4)
    for(int k=0;k<int(low.size());k++){
      const auto [i,f,y]=low[k];auto &s=room[i].side[f];
      for(int x=0;x<s.w;x++){
        V p=surface(i,f,(x+.5f)/s.w,(y+.5f)/s.h);
        int at=y*s.w+x;
        s.next[at]=s.direct[at]+Flux{sunLight(p,i,f,10,at),0}+gather(i,f,p,quality*2,at+1313);
      }
    }
    for(auto &b:room)for(auto &s:b.side)s.cache.swap(s.next);
    cout<<"Bounce "<<bounce+1<<endl;
  }
  #pragma omp parallel for schedule(dynamic,4)
  for(int k=0;k<int(high.size());k++){
    const auto [i,f,y]=high[k];
    const auto &s=room[i].side[f];
    const auto t=s.dst;
    for(int x=0;x<t.w;x++){
      V p=surface(i,f,(x+.5f)/t.w,(y+.5f)/t.h);
      int seed=(t.y+y)*width+t.x+x;
      Flux flux=sample(i,f,p,false)+gather(i,f,p,quality,seed);
      flux.sky+=sunLight(p,i,f,16,seed);
      int at=seed*3;
      if(empty)pixels[at]=encode(flux.sky);
      else{
        pixels[at+1]=encode(flux.sky);
        pixels[at+2]=encode(flux.lamp);
        if(room[i].moving)pixels[at]=encode(.54f);
      }
    }
  }
}
int main(int argc,char **argv){
  if(argc<3)return 1;
  ifstream in(argv[1]);int count;
  if(!(in>>width>>height>>quality>>count))return 2;
  pixels.resize(width*height*3);
  room.resize(count);
  for(int i=0;i<count;i++){
    auto &b=room[i];
    in>>b.id>>b.color>>b.moving;
    if(b.id=="shutter")shutter=i;
    for(float &x:b.center.a)in>>x;
    for(float &x:b.size.a)in>>x;
    b.lo=b.center-b.size*.5f;b.hi=b.center+b.size*.5f;
    for(auto &s:b.side)in>>s.dst.x>>s.dst.y>>s.dst.w>>s.dst.h;
  }
  if(!in)return 3;
  bake(true);
  bake(false);
  // Edge-aware filtering followed by a three-texel gutter around each chart.
  auto clean=pixels;
  for(const auto &b:room)for(const auto &s:b.side){
    auto t=s.dst;
    if(!t.w)continue;
    for(int y=-3;y<t.h+3;y++)for(int x=-3;x<t.w+3;x++){
      int u=clamp(x,0,t.w-1),v=clamp(y,0,t.h-1);
      for(int c=0;c<3;c++){
        const int a=pixels[3*((v+t.y)*width+t.x+u)+c];
        int sum=0,weight=0;
        for(int j=-2;j<=2;j++)for(int k=-2;k<=2;k++){
          int value=pixels[3*((clamp(v+j,0,t.h-1)+t.y)*width+t.x+clamp(u+k,0,t.w-1))+c];
          if(abs(a-value)>22)continue;
          int w=(3-abs(j))*(3-abs(k));
          sum+=value*w;
          weight+=w;
        }
        clean[3*((t.y+y)*width+t.x+x)+c]=(sum+weight/2)/weight;
      }
    }
  }
  ofstream out(argv[2],ios::binary);
  out.write(reinterpret_cast<const char*>(clean.data()),clean.size());
  cout<<width<<" x "<<height<<endl;
}
