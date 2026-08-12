
export const COMPONENTS=[
{id:'arduino',name:'Arduino Uno',icon:'🧠',cat:'Контроллеры',color:0x2c7a61,size:[1.55,.16,.95],v:5,m:.025,
 ports:[
  {id:'5v',label:'5V',type:'power-out',voltage:5,pos:[-.63,.13,-.38]},
  {id:'gnd',label:'GND',type:'ground',pos:[-.47,.13,-.38]},
  {id:'d2',label:'D2',type:'digital',pos:[-.3,.13,-.38]},
  {id:'d3',label:'D3~',type:'digital-pwm',pos:[-.14,.13,-.38]},
  {id:'d4',label:'D4',type:'digital',pos:[.02,.13,-.38]},
  {id:'d5',label:'D5~',type:'digital-pwm',pos:[.18,.13,-.38]},
  {id:'d6',label:'D6~',type:'digital-pwm',pos:[.34,.13,-.38]},
  {id:'d7',label:'D7',type:'digital',pos:[.5,.13,-.38]},
  {id:'d8',label:'D8',type:'digital',pos:[.63,.13,-.2]},
  {id:'d9',label:'D9~',type:'digital-pwm',pos:[.63,.13,-.04]},
  {id:'d10',label:'D10~',type:'digital-pwm',pos:[.63,.13,.12]},
  {id:'d11',label:'D11~',type:'digital-pwm',pos:[.63,.13,.28]},
  {id:'d12',label:'D12',type:'digital',pos:[.48,.13,.38]},
  {id:'d13',label:'D13',type:'digital',pos:[.3,.13,.38]}
 ]},
{id:'esp32',name:'ESP32',icon:'📡',cat:'Контроллеры',color:0x20252d,size:[.9,.12,.45],v:3.3,m:.01,
 ports:[
  {id:'3v3',label:'3V3',type:'power-out',voltage:3.3,pos:[-.3,.1,-.17]},
  {id:'gnd',label:'GND',type:'ground',pos:[-.1,.1,-.17]},
  {id:'18',label:'GPIO18',type:'digital',pos:[.1,.1,-.17]},
  {id:'19',label:'GPIO19',type:'digital',pos:[.3,.1,-.17]}
 ]},
{id:'motor',name:'DC Motor',icon:'⚙️',cat:'Приводы',color:0x667788,size:[.48,.48,.85],v:12,m:.18,
 ports:[
  {id:'m+',label:'M+',type:'motor',pos:[-.18,.25,-.23]},
  {id:'m-',label:'M-',type:'motor',pos:[.18,.25,-.23]}
 ]},
{id:'servo',name:'Servo',icon:'🦾',cat:'Приводы',color:0x345a7a,size:[.5,.42,.7],v:6,m:.055,
 ports:[
  {id:'vcc',label:'VCC',type:'power-in',voltage:5,tolerance:[4.8,6],pos:[-.18,.24,-.22]},
  {id:'gnd',label:'GND',type:'ground',pos:[0,.24,-.22]},
  {id:'sig',label:'SIG',type:'digital',pos:[.18,.24,-.22]}
 ]},
{id:'sensor',name:'HC-SR04',icon:'📶',cat:'Датчики',color:0x2f8a72,size:[.8,.28,.38],v:5,m:.009,
 ports:[
  {id:'vcc',label:'VCC',type:'power-in',voltage:5,tolerance:[4.5,5.5],pos:[-.3,.17,-.14]},
  {id:'trig',label:'TRIG',type:'digital',pos:[-.1,.17,-.14]},
  {id:'echo',label:'ECHO',type:'digital',pos:[.1,.17,-.14]},
  {id:'gnd',label:'GND',type:'ground',pos:[.3,.17,-.14]}
 ]},
{id:'imu',name:'MPU6050',icon:'🧭',cat:'Датчики',color:0x327da8,size:[.46,.08,.46],v:3.3,m:.004,
 ports:[
  {id:'vcc',label:'VCC',type:'power-in',voltage:3.3,tolerance:[3,5],pos:[-.15,.08,-.18]},
  {id:'gnd',label:'GND',type:'ground',pos:[-.05,.08,-.18]},
  {id:'scl',label:'SCL',type:'i2c',pos:[.05,.08,-.18]},
  {id:'sda',label:'SDA',type:'i2c',pos:[.15,.08,-.18]}
 ]},
{id:'battery',name:'Battery 12V',icon:'🔋',cat:'Питание',color:0x444444,size:[1.05,.55,.7],v:12,m:.42,
 ports:[
  {id:'plus',label:'+12V',type:'power-out',voltage:12,pos:[-.22,.32,-.22]},
  {id:'gnd',label:'GND',type:'ground',pos:[.22,.32,-.22]}
 ]},,
{id:'l298n',name:'L298N Motor Driver',icon:'🔌',cat:'Приводы',color:0xb83b3b,size:[1.35,.18,.9],v:12,m:.035,
 ports:[
  {id:'12v',label:'+12V',type:'power-in',voltage:12,tolerance:[7,12],pos:[-.55,.14,-.34]},
  {id:'gnd',label:'GND',type:'ground',pos:[-.3,.14,-.34]},
  {id:'5v',label:'5V',type:'power-out',voltage:5,pos:[-.05,.14,-.34]},
  {id:'ena',label:'ENA',type:'digital',pos:[.2,.14,-.34]},
  {id:'in1',label:'IN1',type:'digital',pos:[.42,.14,-.34]},
  {id:'in2',label:'IN2',type:'digital',pos:[.58,.14,-.18]},
  {id:'enb',label:'ENB',type:'digital',pos:[.58,.14,.02]},
  {id:'in3',label:'IN3',type:'digital',pos:[.58,.14,.22]},
  {id:'in4',label:'IN4',type:'digital',pos:[.42,.14,.34]},
  {id:'out1',label:'OUT1',type:'motor-out',pos:[-.48,.14,.34]},
  {id:'out2',label:'OUT2',type:'motor-out',pos:[-.18,.14,.34]},
  {id:'out3',label:'OUT3',type:'motor-out',pos:[.18,.14,.34]},
  {id:'out4',label:'OUT4',type:'motor-out',pos:[.48,.14,.34]}
 ]}
,{id:'chassis',name:'Robot Chassis',icon:'🛞',cat:'Конструкция',color:0x5a3b72,size:[2.4,.18,1.6],v:0,m:.7,ports:[]}
];
export const COMPONENT_MAP=Object.fromEntries(COMPONENTS.map(x=>[x.id,x]));
