/* ===================================================================
   启明芯城 — 前端商品数据（模板演示用）
   后期接后端时，只需把 PRODUCTS / CATS 换成接口返回的 JSON 即可
   =================================================================== */

/* 生成四档阶梯价：1+ / 10+ / 100+ / 1000+ */
function L(p) {
  const r = (x) => {
    if (x >= 10) return +x.toFixed(2);
    if (x >= 1) return +x.toFixed(3);
    if (x >= 0.1) return +x.toFixed(4);
    return +x.toFixed(4);
  };
  return [[1, r(p)], [10, r(p * 0.94)], [100, r(p * 0.88)], [1000, r(p * 0.82)]];
}

/* ---------- 分类树 ---------- */
const CATS = [
  {
    key: 'passive', name: '容阻感元件',
    icon: 'M3 12h7M14 12h7M10 6v12M14 6v12',
    groups: [
      { h: '电容器', links: ['MLCC片式电容', 'MLCC插装独石电容', '片式铝电解电容', '插装铝电解电容', '牛角式电解电容', '螺栓固定铝电解电容', '钽质电容', '固态电解质电容', '安规认证电容', '插装瓷介电容', '超级电容', '电容排件', 'CBB聚丙烯膜电容', '锂离子超级电容', '薄膜介质电容', '可变电容', '铌氧化物电容', '纸介电容', '云母及PTFE电容', '硅基电容', '固液混合型铝电解电容', '圆盘式电容'] },
      { h: '电阻器', links: ['片式电阻', '引线电阻', '采样电阻与分流器', '电阻排件', '铝壳及瓷管电阻', '可变电阻与电位器', 'NTC负温热敏电阻', 'PTC正温热敏电阻', '光敏电阻器', '压敏电阻器'] },
      { h: '电感与变压器', links: ['片式电感', '功率型电感', '一体成型压铸电感', '色环及引线电感', '互感器件', '网络接口变压器', '无线充电线圈件', '电源用变压器', '脉冲型变压器', '音频用变压器', '可变电感器', '电感变压器配件', '磁珠件'] },
    ]
  },
  {
    key: 'ctrl', name: '控制与逻辑芯片',
    icon: 'M8 8h8v8H8zM12 3v5M12 16v5M3 12h5M16 12h5',
    groups: [
      { h: '微控制器与处理器', links: ['MCU/MPU/SOC单片机', 'DSP/DSC数字信号处理器', 'CPLD/FPGA可编程逻辑'] },
      { h: '逻辑集成电路', links: ['逻辑门电路', '反相器芯片', '锁存芯片', '移位寄存芯片', '触发芯片', '缓冲驱动收发芯片', '电平转换移位芯片', '数字比较芯片', '计数分频芯片', '奇偶校验芯片', '信号开关与多路复用器', '单稳态振荡芯片', 'FIFO先进先出存储', '特殊逻辑器件'] },
    ]
  },
  {
    key: 'discrete', name: '分立半导体器件',
    icon: 'M4 12h4M16 12h4M8 7v10l7-5zM15 7v10',
    groups: [
      { h: '二极管器件', links: ['齐纳二极管', '肖特基整流管', '普通整流二极管', '桥式整流器', '快恢复高效二极管', '开关型二极管', 'SBR超势垒整流器', '变容型二极管', '雪崩型二极管', '触发型二极管', 'PIN型二极管', 'TVS/ESD静电浪涌保护', 'LED发光二极管', 'GDT气体放电管', 'TSS半导体放电管', '玻璃封装放电管', 'SiC二极管'] },
      { h: '晶体管与MOS管', links: ['MOSFET场效应管', 'TVS/ESD静电浪涌保护', 'BJT三极管', '可控硅晶闸管及模块', '数字型晶体管', 'IGBT管及模块', 'TSS半导体放电管', '达林顿晶体管', '达林顿阵列管', 'JFET结型场效应管', 'IPM智能功率模块'] },
      { h: 'SiC功率器件', links: ['SiC二极管', 'SiC MOSFET场效应管', 'SiC JFET结型场效应管', 'SiC晶闸管'] },
      { h: 'GaN功率器件', links: ['GaN HEMT晶体管'] },
    ]
  },
  {
    key: 'power', name: '电路防护与电源管理',
    icon: 'M13 3L6 13h5l-1 8 7-10h-5z',
    groups: [
      { h: '电源管理与稳压', links: ['PFC功率因数控制器', '同步整流控制IC', '快充协议IC', '理想二极管及ORing控制', '电源时序控制IC', 'LDO线性稳压器', 'DC-DC转换芯片', 'AC-DC控制稳压芯片', '基准电压芯片', '恒流源与电流源', '电机驱动IC', '电压监控复位IC', '漏电保护IC', '功率电子切换器', '电池管理IC', 'PoE供电控制IC', '浪涌抑制器件', '无线充放电IC', 'LED保护器件', 'PMIC专用电源管理', '电荷泵IC', '隔离DC/DC转换模块', '隔离栅极驱动IC', '变压器驱动IC', '电流检测放大器', 'LED驱动IC', '栅极驱动IC', 'BLDC无刷电机驱动IC', '有刷电机驱动IC', '步进电机驱动IC', '继电器线圈驱动IC'] },
      { h: '电路保护器件', links: ['压敏电阻器', 'GDT气体放电管', '玻璃封装放电管', '自恢复熔断器', '一次性熔断器', '车用熔断器', 'TCO温度熔断器', '熔断器底座', '熔断器管', 'TVS/ESD静电浪涌保护', 'TSS半导体放电管', '浪涌抑制器件', 'LED保护器件'] },
      { h: '电机驱动IC', links: ['BLDC无刷电机驱动IC', '有刷电机驱动IC', '步进电机驱动IC', '继电器线圈驱动IC', '栅极驱动IC'] },
    ]
  },
  {
    key: 'iface', name: '接口与时钟电路',
    icon: 'M3 12h3l2-6 3 12 3-12 2 6h5',
    groups: [
      { h: '定时与时钟电路', links: ['RTC实时时钟', '555时基定时器', '时钟缓冲驱动分配器', '时钟发生与PLL合成器', '时钟抖动抑制', '时基定时器件', '时钟延时器件', '时钟恢复与提取', 'SyncE/IEEE1588时钟同步', '时钟倍频器件', '专用时钟计时IC', 'DCO数控振荡器'] },
      { h: '通信接口IC', links: ['RS-485/422收发芯片', 'RS-232收发芯片', 'CAN总线收发器', 'CAN总线控制器', 'USB桥接芯片', 'USB HUB集线芯片', '总线转串口芯片', '以太网PHY收发器', '以太网MAC控制器', '以太网交换芯片', 'LIN总线收发器', '安全加密认证IC', '模拟开关与复用器', '特殊用途模拟开关', 'LVDS接口芯片', 'PCI/PCIe接口IC', '信号缓冲中继分配', 'IO扩展芯片', 'SerDes串并转换', '电信接口芯片', '音频接口IC', '视频接口IC', '其他接口IC', '隔离CAN收发器', '隔离CAN收发器(带电源)', '隔离RS-232收发器', '隔离RS-232收发器(带电源)', '隔离USB桥接芯片', '隔离USB桥接芯片(带电源)'] },
    ]
  },
  {
    key: 'conn', name: '互连器件与开关',
    icon: 'M7 9h10v5a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3zM10 9V5M14 9V5',
    groups: [
      { h: '接插件', links: ['线对板插座', '塑壳连接器', '塑壳端子件', '排针座', '排母座', '车规连接器', 'IDC牛角刺破连接器', 'Micro-Match接插件', 'FFC柔性扁平排线', 'FPC/FFC软排连接器', '板对板背板连接器', 'DIN41612接插件', 'USB接插件', 'HDMI接插件', 'DP显示接口接插件', 'D-Sub/VGA接插件', 'DVI接插件', 'IEEE1394火线接插件', '插拔式端子排', '螺钉压接端子排', '弹簧压接端子排', '栅栏式端子排', '快速接线端子排', 'IC与晶体管插座', 'RF同轴接插件', '射频馈电绝缘子', '耳机音频接插件', 'RCA莲花接插件', 'SIM卡座', 'SD存储卡座', 'RJ45/RJ11网口接插件', 'PCI/PCIe插槽', 'SAS/SATA/M.2硬盘接口', 'DDR内存插槽', '光模块接口件', '金手指插槽', 'DC电源插座', 'AC电源插座', '纽扣电池座', '刀片弹片电池座', '光纤接插件', '短路跳线帽件', '插针插孔件', 'Pogo Pin弹簧探针', '测试点与测试环', '圆形线缆接插件', '圆形DIN接插件', 'XLR卡侬接插件', '接插件配件', '光伏板接插件', '接插件外壳', '电源接插件', '杜邦线与端子排线', '射频跳线组件'] },
      { h: '开关与按键', links: ['轻触式按键开关', '限位行程开关', '按压式开关', '直键式开关', '钮子拨动开关', '船型翘板开关', '拨动滑动开关', '拨码设定开关', '旋转编码式开关', '旋转编码器件', '旋转式开关', '拨轮式开关', '多向拨动开关', '摇杆导航开关', '专用型开关', '机械轴体', '金属锅仔片', '开关键帽配件', '多功能组合开关'] },
      { h: '接线端子件', links: ['圆环端子', '窥口式端子', '叉形端子', '钩形端子', '针形端子', '片形端子', '管形端子', '管形裸压端头', '中间对接管件', '焊锡环热缩端子', '插片插簧组件', '子弹头端子', '压线固定扣', '闭端压线帽', '免破线快速夹', 'PCB焊装端子', '焊装插片端子', '方形铜质端子'] },
    ]
  },
  {
    key: 'rf', name: '转换器与射频无线',
    icon: 'M4 9.5a12 12 0 0 1 16 0M7 13a8 8 0 0 1 10 0M10 16.5a4 4 0 0 1 4 0',
    groups: [
      { h: '数据转换器', links: ['ADC模数转换器', 'DAC数模转换器', '电能计量IC', '数字式电位器', 'AFE模拟前端', 'DDS直接数字频率合成', 'RMS-DC转换IC', 'V/F、F/V转换IC', '触摸控制IC', '专用型ADC/DAC', '隔离ADC器件', '隔离ADC(带电源)'] },
      { h: '射频与天线器件', links: ['射频调制解调器', '射频前端模组', '射频功率放大器件', '可调谐滤波器件', 'RF功分合路器件', '天线组件', '射频跳线组件', '无线收发IC', '射频切换开关', '射频卡IC', 'RF衰减器件', 'RF放大器件', '射频低噪放LNA', 'RF耦合器件', 'RF混频器件', 'RF检波器件', '双工滤波组件', '巴伦转换件', '其他RF IC及模组', 'RF同轴接插件', 'VCO压控振荡器', 'SAW声表面波滤波器', 'RF滤波组件'] },
    ]
  },
  {
    key: 'opto', name: '光电与显示器件',
    icon: 'M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z',
    groups: [
      { h: '光电元件', links: ['LED发光二极管', 'UVLED紫外发光管', 'COB集成光源', '红外发射二极管', '光电三极管', 'IRM红外接收头', '光敏二极管', '激光发射二极管', '光纤收发模组', 'IrDA红外收发模组', '光电器件配件', 'RGB三色LED', '内置IC型RGB LED', '槽型光耦开关(晶体管输出)', '反射式光传感开关', '槽型光耦开关(逻辑输出)'] },
      { h: 'LED与显示驱动', links: ['LED驱动IC', '数码管驱动IC', 'LCD驱动IC', 'OLED驱动IC', 'VFD驱动IC', '照明驱动IC', '激光驱动IC'] },
      { h: '光电耦合器', links: ['栅极驱动型光耦', '逻辑输出型光耦', '晶体管输出型光耦', '可控硅输出型光耦', 'MOS输出固态继电器', '可控硅输出固态继电器'] },
      { h: '显示面板', links: ['OLED显示面板', 'LCD液晶面板', 'LED点阵面板', 'VFD荧光面板', 'LED七段数码管', '电子墨水屏'] },
    ]
  },
  {
    key: 'filter', name: '滤波与频率元件',
    icon: 'M3 12c1.5-7 3.5 7 5 0s3.5-7 5 0 3.5 7 5 0 1.5-7 3 0',
    groups: [
      { h: '振荡器与谐振器', links: ['扩频型振荡器', '无源晶体谐振器', '有源晶体振荡器', '陶瓷无源谐振器', '热敏无源谐振器', 'SAW有源振荡器', 'SAW无源谐振器', 'TCXO温补晶振', 'OCXO恒温晶振', 'VCXO压控晶振', 'VCO压控振荡器', 'VCTXO压控温补晶振', 'DCO数控振荡器', '预编程型振荡器'] },
      { h: '磁性元件与EMI滤波', links: ['磁珠件', '共模抑制滤波器', '穿心电容滤波器', 'EMC抑制滤波器', '陶瓷介质滤波器', '钳位型滤波器', '有源型滤波器', 'EMI滤波网络', '晶体谐振滤波器', '噪声抑制磁性片', '开关电容型滤波器', 'RF滤波组件', 'SAW声表面波滤波器', '可调谐滤波器件'] },
    ]
  },
  {
    key: 'memory', name: '存储与感测器件',
    icon: 'M6 4h12v16H6zM9 8h6M9 12h6M9 16h4',
    groups: [
      { h: '存储芯片', links: ['EEPROM存储芯片', 'NOR型闪存', 'NAND型闪存', 'eMMC嵌入式存储', 'ROM非易失存储', 'RAM随机存储器', 'SRAM静态存储器', 'DRAM动态存储器', 'SDRAM同步动态存储', 'DDR同步存储', 'FRAM铁电存储器', 'UFS闪存', 'SSRAM同步静态存储', 'PSRAM伪静态存储', 'nvSRAM掉电保持存储', 'iButton纽扣存储件', '字库存储IC', '存储控制IC', 'FPGA配置存储', '多芯片封装存储'] },
      { h: '感测器件', links: ['压力感测器件', '传感器模组', '测力与测压元件', '心率感测器件', '流量感测器件', '差压感测器件', 'PM2.5粉尘传感器', '气体流量感测器件', 'VOC挥发性气体传感器', '电容式传感IC', 'NTC负温热敏电阻', 'PTC正温热敏电阻', '温度控制开关', '温度感测器件', '振动感测器件', '图像感测器件', '光敏电阻器', '槽型光耦开关(逻辑输出)', '环境光感测器件', '光纤激光感测器', '触摸感应IC', '位置感测器件', '姿态陀螺感测', '温湿度感测器件', '气体感测器件', '液位感测器件', '人体感应器件', '超声波收发模组', '接近感测器件', '专用型感测器件', '线性霍尔器件', '电流感测器件', '霍尔式开关', '三维磁感测器件', '磁角度感测器件', '干簧继电器管'] },
      { h: '磁学传感器', links: ['线性霍尔器件', '电流感测器件', '磁角度感测器件', '霍尔式开关', '三维磁感测器件', '干簧继电器管'] },
      { h: '信号隔离器', links: ['数字式隔离器', '隔离放大器件', '隔离RS-485/422收发器', '隔离CAN收发器', '隔离I2C器件', '隔离ADC器件', '隔离数字量IO', '光耦替代仿真IC', '隔离USB桥接芯片', '隔离LVDS缓冲器', '隔离比较器', '隔离RS-232收发器', '隔离SPI器件', '隔离ADC(带电源)', '隔离SPI(带电源)', '隔离USB桥接芯片(带电源)', '隔离RS-232收发器(带电源)', '隔离放大(带电源)', '数字隔离(带电源)', '隔离RS-485/422(带电源)', '隔离I2C(带电源)', '隔离CAN收发器(带电源)', '隔离型固态继电器', '隔离DC/DC转换模块', '隔离栅极驱动IC', '变压器驱动IC', '晶体管输出型光耦', 'MOS输出固态继电器', '可控硅输出型光耦', '逻辑输出型光耦', '可控硅输出固态继电器', '栅极驱动型光耦'] },
    ]
  },
  {
    key: 'emech', name: '机电执行元件',
    icon: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4',
    groups: [
      { h: '继电器件', links: ['功率型继电器', '信号型继电器', '磁保持型继电器', '车规继电器', '簧片式继电器', '继电器底座配件', '高频射频继电器'] },
      { h: '音频与振动元件', links: ['压电蜂鸣片', '有源蜂鸣器', '扬声器单元', '驻极体咪头', 'MEMS硅麦', '振动马达件'] },
    ]
  },
  {
    key: 'module', name: '功能与通信模块',
    icon: 'M5 5h14v14H5zM9 9h6v6H9z',
    groups: [
      { h: '功能模块板', links: ['音视频模组', '电机驱动模组', '其他功能模组', 'LED七段数码管', '传感器模组', 'AC-DC电源模组', 'DC-DC电源模组', '隔离型电源模组', 'DC-AC逆变模组'] },
      { h: '无线与通信模块', links: ['USB桥接模组', 'RFID射频模组', '蜂窝通信模组', 'LoRa无线模组', 'ZigBee无线模组', '蓝牙通信模组', 'CAN总线模组', 'RS-485总线模组', 'RS-232总线模组', '以太网通信模组', 'Wi-Fi通信模组', 'GNSS定位模组', '射频模组'] },
      { h: '方案评估板', links: ['电源类评估板', 'MCU类评估板', '传感器评估板', '专用芯片评估板', '模拟类评估板', '数字类评估板', '平台配套服务'] },
      { h: '电源模块板', links: ['AC-DC电源模组', 'DC-DC电源模组', '隔离型电源模组', 'DC-AC逆变模组'] },
    ]
  },
  {
    key: 'analog', name: '放大器件与开发平台',
    icon: 'M6 4v16l13-8zM6 12H3',
    groups: [
      { h: '开发工具与套件', links: ['开发板件', '仿真烧录工具', '技术书籍', '洞洞板及面包板', '树莓派主板', '创客教学套件'] },
      { h: '运放与比较器', links: ['运放器件', '比较器器件', '差分型运放', 'FET输入型运放', '仪表用放大器', '精密型运放', 'PGA/VGA可编程增益放大器', '采样保持放大器', '电流检测放大器', '音频功放IC', '视频信号放大器', '模拟乘法器与除法器', '特殊功能放大器件', '射频功率放大器件', '射频低噪放LNA', 'RF放大器件', '隔离放大器件', '隔离放大(带电源)'] },
    ]
  },
];

/* ---------- 商品库 ---------- */
const PRODUCTS = [
  {
    id: 'C1001', name: 'STM32F103C8T6', brand: 'ST', brandCn: '意法半导体',
    cat: 'ctrl', cat2: '微控制器与处理器', cat3: 'MCU/MPU/SOC单片机', art: 'ic', pkg: 'LQFP-48', weight: 0.35, mpq: 250, unit: '个',
    price: 5.85, stock: 128600, sold: 8642, flags: ['hot'],
    tags: ['原厂正品', 'SMT 扩展库'], accessories: ['C1024', 'C1023', 'C1006'], orderStock: 20000, leadTime: '7 天',
    params: [['内核', 'ARM Cortex-M3'], ['主频', '72 MHz'], ['Flash', '64 KB'], ['SRAM', '20 KB'],
             ['工作电压', '2.0 ~ 3.6 V'], ['I/O 数量', '37'], ['工作温度', '-40 ~ +85 ℃']],
    desc: 'STM32F103C8T6 是意法半导体主流增强型 ARM Cortex-M3 内核微控制器，72MHz 主频、64KB Flash、20KB SRAM，集成 2 路 12 位 ADC、3 路 USART、2 路 SPI、2 路 I2C、CAN 与 USB 全速接口。LQFP-48 封装，适合工控板、电机驱动、数据采集等通用嵌入式场景。'
  },
  {
    id: 'C1002', name: 'STM32G030F6P6', brand: 'ST', brandCn: '意法半导体',
    cat: 'ctrl', cat2: '微控制器与处理器', cat3: 'MCU/MPU/SOC单片机', art: 'ic', pkg: 'TSSOP-20', weight: 0.08, mpq: 740, unit: '个',
    price: 3.20, stock: 45200, sold: 3210, flags: ['new'],
    params: [['内核', 'ARM Cortex-M0+'], ['主频', '64 MHz'], ['Flash', '32 KB'], ['SRAM', '8 KB'],
             ['工作电压', '2.0 ~ 3.6 V'], ['I/O 数量', '16'], ['工作温度', '-40 ~ +85 ℃']],
    desc: 'STM32G0 系列入门级 Cortex-M0+ MCU，性价比突出，内置 12 位 ADC 与多路定时器，适合小家电、传感器节点、LED 控制等成本敏感型设计。'
  },
  {
    id: 'C1003', name: 'GD32F103C8T6', brand: 'GigaDevice', brandCn: '兆易创新',
    cat: 'ctrl', cat2: '微控制器与处理器', cat3: 'MCU/MPU/SOC单片机', art: 'ic', pkg: 'LQFP-48', weight: 0.35, mpq: 250, unit: '个',
    price: 4.60, stock: 96400, sold: 6120, flags: ['hot'],
    params: [['内核', 'ARM Cortex-M3'], ['主频', '108 MHz'], ['Flash', '64 KB'], ['SRAM', '20 KB'],
             ['工作电压', '2.6 ~ 3.6 V'], ['I/O 数量', '37'], ['工作温度', '-40 ~ +85 ℃']],
    desc: '兆易创新 GD32F103 系列，与 STM32F103 引脚兼容、主频更高（108MHz），可直接替换升级，广泛用于现有 STM32 方案的国产化替代。'
  },
  {
    id: 'C1004', name: 'ESP32-WROOM-32E (4MB)', brand: 'Espressif', brandCn: '乐鑫科技',
    cat: 'module', cat2: '无线与通信模块', cat3: 'Wi-Fi通信模组', art: 'module', pkg: 'SMD-38', weight: 2.4, mpq: 650, unit: '个',
    price: 13.60, stock: 23800, sold: 4520, flags: ['hot'],
    params: [['芯片', 'ESP32-D0WD-V3'], ['无线', 'WiFi 802.11 b/g/n + BLE 4.2'], ['Flash', '4 MB'],
             ['工作电压', '3.0 ~ 3.6 V'], ['天线', '板载 PCB 天线'], ['工作温度', '-40 ~ +85 ℃']],
    desc: '乐鑫 ESP32-WROOM-32E 模组，双核 240MHz Xtensa LX6，集成 WiFi 与蓝牙双模，4MB SPI Flash，板载 PCB 天线并通过 SRRC/FCC/CE 认证，是物联网终端最主流的联网方案。'
  },
  {
    id: 'C1005', name: 'ESP-12F (ESP8266)', brand: 'Ai-Thinker', brandCn: '安信可',
    cat: 'module', cat2: '无线与通信模块', cat3: 'Wi-Fi通信模组', art: 'module', pkg: 'SMD-22', weight: 1.2, mpq: 800, unit: '个',
    price: 6.20, stock: 51200, sold: 7830, flags: [],
    params: [['芯片', 'ESP8266EX'], ['无线', 'WiFi 802.11 b/g/n'], ['Flash', '4 MB'],
             ['工作电压', '3.0 ~ 3.6 V'], ['接口', 'UART / HSPI / I2C'], ['工作温度', '-40 ~ +85 ℃']],
    desc: '安信可 ESP-12F 是 ESP8266 系列中引脚最全、最常用的模组，板载 4MB Flash，支持 AT 指令与 SDK 二次开发，适合智能插座、传感器上报等轻量联网场景。'
  },
  {
    id: 'C1006', name: 'CH340C', brand: 'WCH', brandCn: '沁恒微电子',
    cat: 'iface', cat2: '通信接口IC', cat3: '总线转串口芯片', art: 'soic', pkg: 'SOP-16', weight: 0.15, mpq: 50, unit: '个',
    price: 2.10, stock: 186000, sold: 15200, flags: ['hot'],
    params: [['功能', 'USB 转串口'], ['接口', 'USB 2.0 全速 / UART'], ['波特率', '50 bps ~ 2 Mbps'],
             ['工作电压', '3.3 V / 5 V'], ['内置晶振', '是'], ['工作温度', '-40 ~ +85 ℃']],
    desc: '沁恒 CH340C 内置晶振，无需外部 12MHz 晶体即可工作，外围极简。支持 3.3V/5V 供电，兼容 CH340G 引脚，是 USB 转 TTL 最常用的国产方案。'
  },
  {
    id: 'C1007', name: 'MAX3232ESE+T', brand: 'Maxim', brandCn: '亚德诺',
    cat: 'iface', cat2: '通信接口IC', cat3: 'RS-232收发芯片', art: 'soic', pkg: 'SOIC-16', weight: 0.18, mpq: 50, unit: '个',
    price: 3.80, stock: 32600, sold: 2180, flags: [],
    params: [['功能', 'RS-232 收发器'], ['通道', '2 收 2 发'], ['数据率', '250 kbps'],
             ['工作电压', '3.0 ~ 5.5 V'], ['外置电容', '4 × 0.1μF'], ['工作温度', '-40 ~ +85 ℃']],
    desc: 'MAX3232 双通道 RS-232 电平转换芯片，3.0~5.5V 宽压工作，仅需 4 个 0.1μF 电荷泵电容，用于 MCU 与 PC 串口之间的电平转换。'
  },
  {
    id: 'C1008', name: 'NE555DR', brand: 'TI', brandCn: '德州仪器',
    cat: 'iface', cat2: '定时与时钟电路', cat3: '555时基定时器', art: 'soic', pkg: 'SOIC-8', weight: 0.08, mpq: 2500, unit: '个',
    price: 0.28, stock: 420000, sold: 32600, flags: [],
    params: [['功能', '单定时器'], ['供电范围', '4.5 ~ 16 V'], ['输出电流', '±200 mA'],
             ['静态电流', '3 mA'], ['工作温度', '-40 ~ +85 ℃'], ['封装', 'SOIC-8']],
    desc: '经典 555 定时器，可配置为单稳态、无稳态、施密特触发等模式，用于延时、振荡、PWM 发生等通用电路。'
  },
  {
    id: 'C1009', name: 'LM358DR', brand: 'TI', brandCn: '德州仪器',
    cat: 'analog', cat2: '运放与比较器', cat3: '运放器件', art: 'soic', pkg: 'SOIC-8', weight: 0.08, mpq: 2500, unit: '个',
    price: 0.26, stock: 386000, sold: 28900, flags: [],
    params: [['通道', '双运放'], ['带宽', '1.2 MHz'], ['压摆率', '0.5 V/μs'],
             ['供电范围', '3 ~ 32 V（单/双电源）'], ['输入失调', '2 mV'], ['工作温度', '-40 ~ +85 ℃']],
    desc: 'LM358 双运放，单电源 3~32V 宽压工作，可做信号放大、滤波、比较、恒流源等，是通用模拟电路最常备的运放之一。'
  },
  {
    id: 'C1010', name: 'TL431AIDBZR', brand: 'TI', brandCn: '德州仪器',
    cat: 'power', cat2: '电源管理与稳压', cat3: '基准电压芯片', art: 'sot', pkg: 'SOT-23-3', weight: 0.008, mpq: 3000, unit: '个',
    price: 0.19, stock: 268000, sold: 18600, flags: [],
    params: [['类型', '可调并联稳压源'], ['基准电压', '2.495 V'], ['精度', '±1%'],
             ['输出范围', '2.5 ~ 36 V'], ['灌电流', '1 ~ 100 mA'], ['工作温度', '-40 ~ +125 ℃']],
    desc: 'TL431 精密可调基准源，常用作开关电源反馈、ADC 基准、过压保护阈值设定，SOT-23 小封装适合高密度布板。'
  },
  {
    id: 'C1011', name: 'AMS1117-3.3', brand: 'AMS', brandCn: 'AMC',
    cat: 'power', cat2: '电源管理与稳压', cat3: 'LDO线性稳压器', art: 'sot', pkg: 'SOT-223', weight: 0.12, mpq: 2500, unit: '个',
    price: 0.32, stock: 520000, sold: 68200, flags: ['hot'],
    tags: ['常用料'], accessories: ['C1023', 'C1024'], orderStock: 50000, leadTime: '5 天',
    params: [['类型', 'LDO 线性稳压'], ['输出电压', '3.3 V (固定)'], ['最大电流', '1 A'],
             ['压差', '1.1 V @ 1A'], ['输入电压', '≤ 15 V'], ['工作温度', '-40 ~ +125 ℃']],
    desc: 'AMS1117-3.3 是应用最广的 1A 低压差线性稳压器，固定 3.3V 输出，外围仅需输入输出各一颗电容。注意压差约 1.1V，输入 5V 转 3.3V 时需考虑散热。'
  },
  {
    id: 'C1012', name: 'MP1584EN', brand: 'MPS', brandCn: '芯源系统',
    cat: 'power', cat2: '电源管理与稳压', cat3: 'DC-DC转换芯片', art: 'soic', pkg: 'SOIC-8', weight: 0.08, mpq: 2500, unit: '个',
    price: 1.05, stock: 76400, sold: 9800, flags: ['new'],
    tags: ['SMT 扩展库'], accessories: ['C1027', 'C1019', 'C1023'], orderStock: 30000, leadTime: '15 天',
    params: [['类型', '同步降压 DC-DC'], ['输入电压', '4.5 ~ 28 V'], ['输出电流', '3 A'],
             ['开关频率', '100 kHz ~ 1.5 MHz 可调'], ['基准电压', '0.8 V'], ['工作温度', '-40 ~ +125 ℃']],
    desc: 'MPS MP1584 高效率同步降压转换器，4.5~28V 宽输入、3A 输出，开关频率可调，是 12V/24V 转 5V 系统的主流方案。'
  },
  {
    id: 'C1013', name: 'LM2596S-5.0', brand: 'TI', brandCn: '德州仪器',
    cat: 'power', cat2: '电源管理与稳压', cat3: 'DC-DC转换芯片', art: 'to220', pkg: 'TO-263-5', weight: 1.4, mpq: 45, unit: '个',
    price: 2.35, stock: 42800, sold: 7300, flags: [],
    params: [['类型', '降压 DC-DC'], ['输入电压', '4.5 ~ 40 V'], ['输出', '5.0 V 固定'],
             ['输出电流', '3 A'], ['开关频率', '150 kHz'], ['工作温度', '-40 ~ +125 ℃']],
    desc: 'LM2596 经典降压开关稳压器，内置开关管，外围仅需电感、二极管与电容，5V/3A 输出，工业与车载场景使用极广。'
  },
  {
    id: 'C1014', name: 'TPS5430DDAR', brand: 'TI', brandCn: '德州仪器',
    cat: 'power', cat2: '电源管理与稳压', cat3: 'DC-DC转换芯片', art: 'soic', pkg: 'SOIC-8', weight: 0.1, mpq: 2500, unit: '个',
    price: 4.60, stock: 18600, sold: 2140, flags: [],
    params: [['类型', '降压 DC-DC'], ['输入电压', '5.5 ~ 36 V'], ['输出电流', '3 A'],
             ['开关频率', '500 kHz'], ['基准电压', '1.221 V'], ['工作温度', '-40 ~ +125 ℃']],
    desc: 'TPS5430 高集成 3A 降压转换器，500kHz 高开关频率可减小电感体积，内置补偿网络，适合空间受限的工业电源设计。'
  },
  {
    id: 'C1015', name: 'IRF540NPBF', brand: 'Infineon', brandCn: '英飞凌',
    cat: 'discrete', cat2: '晶体管与MOS管', cat3: 'MOSFET场效应管', art: 'to220', pkg: 'TO-220AB', weight: 2, mpq: 50, unit: '个',
    price: 1.65, stock: 62400, sold: 8100, flags: [],
    params: [['类型', 'N 沟道 MOSFET'], ['Vds', '100 V'], ['Id', '33 A'],
             ['Rds(on)', '44 mΩ @ Vgs=10V'], ['Vgs(th)', '2 ~ 4 V'], ['功耗', '130 W']],
    desc: 'IRF540N 是应用最广的 100V/33A N 沟道功率 MOSFET，低导通电阻，适合电机驱动、开关电源、大电流负载开关。TO-220 封装便于加装散热片。'
  },
  {
    id: 'C1016', name: 'IRLML6402TRPBF', brand: 'Infineon', brandCn: '英飞凌',
    cat: 'discrete', cat2: '晶体管与MOS管', cat3: 'MOSFET场效应管', art: 'sot', pkg: 'SOT-23-3', weight: 0.008, mpq: 3000, unit: '个',
    price: 0.23, stock: 216000, sold: 26400, flags: [],
    params: [['类型', 'P 沟道 MOSFET'], ['Vds', '-20 V'], ['Id', '-3.7 A'],
             ['Rds(on)', '65 mΩ @ Vgs=-4.5V'], ['Vgs(th)', '-0.9 V'], ['功耗', '1.3 W']],
    desc: 'IRLML6402 低压 P 沟道 MOSFET，-20V/-3.7A，栅极阈值低，可直接由 3.3V GPIO 驱动，常用作电源通路切换与反接保护。'
  },
  {
    id: 'C1017', name: '2N7002', brand: 'CJ', brandCn: '长电科技',
    cat: 'discrete', cat2: '晶体管与MOS管', cat3: 'MOSFET场效应管', art: 'sot', pkg: 'SOT-23-3', weight: 0.008, mpq: 3000, unit: '个',
    price: 0.05, stock: 860000, sold: 128000, flags: [],
    params: [['类型', 'N 沟道 MOSFET'], ['Vds', '60 V'], ['Id', '115 mA'],
             ['Rds(on)', '7.5 Ω @ Vgs=10V'], ['Vgs(th)', '1 ~ 2.5 V'], ['功耗', '200 mW']],
    desc: '2N7002 小信号 N 沟道 MOS，SOT-23 封装，用于电平转换、小电流开关、LED 驱动，是最通用的贴片 MOS 之一。'
  },
  {
    id: 'C1018', name: 'S8050 (J3Y)', brand: 'CJ', brandCn: '长电科技',
    cat: 'discrete', cat2: '晶体管与MOS管', cat3: 'BJT三极管', art: 'sot', pkg: 'SOT-23-3', weight: 0.008, mpq: 3000, unit: '个',
    price: 0.04, stock: 1200000, sold: 156000, flags: [],
    params: [['类型', 'NPN 小信号三极管'], ['Vceo', '25 V'], ['Ic', '500 mA'],
             ['hFE', '120 ~ 400'], ['功耗', '300 mW'], ['封装', 'SOT-23']],
    desc: 'S8050 NPN 通用小功率三极管，Ic 达 500mA，常用于继电器驱动、LED 驱动、信号放大。'
  },
  {
    id: 'C1019', name: 'SS34', brand: 'CJ', brandCn: '长电科技',
    cat: 'discrete', cat2: '二极管器件', cat3: '肖特基整流管', art: 'smd', pkg: 'SMA (DO-214AC)', weight: 0.06, mpq: 5000, unit: '个',
    price: 0.06, stock: 940000, sold: 142000, flags: ['hot'],
    tags: ['基础分立件'], accessories: ['C1012'], orderStock: 100000, leadTime: '7 天',
    params: [['类型', '肖特基二极管'], ['Vrrm', '40 V'], ['If', '3 A'],
             ['Vf', '0.5 V @ 3A'], ['封装', 'SMA'], ['工作温度', '-55 ~ +150 ℃']],
    desc: 'SS34 3A/40V 肖特基二极管，低正向压降、快速恢复，用于开关电源续流、反接保护、整流电路。'
  },
  {
    id: 'C1020', name: '1N4148W', brand: 'CJ', brandCn: '长电科技',
    cat: 'discrete', cat2: '二极管器件', cat3: '开关型二极管', art: 'smd', pkg: 'SOD-123', weight: 0.01, mpq: 3000, unit: '个',
    price: 0.03, stock: 2400000, sold: 286000, flags: [],
    params: [['类型', '高速开关二极管'], ['Vrrm', '100 V'], ['If', '150 mA'],
             ['trr', '4 ns'], ['封装', 'SOD-123'], ['工作温度', '-55 ~ +150 ℃']],
    desc: '1N4148W 贴片高速开关二极管，100V/150mA，反向恢复时间 4ns，用于信号隔离、钳位、续流。'
  },
  {
    id: 'C1021', name: 'SMAJ12A', brand: 'Littelfuse', brandCn: '力特',
    cat: 'discrete', cat2: '二极管器件', cat3: 'TVS/ESD静电浪涌保护', art: 'smd', pkg: 'SMA (DO-214AC)', weight: 0.06, mpq: 5000, unit: '个',
    price: 0.21, stock: 168000, sold: 14200, flags: [],
    params: [['类型', 'TVS 瞬态抑制（单向）'], ['Vbr', '13.3 ~ 14.7 V'], ['Vwm', '12 V'],
             ['Ppk', '400 W'], ['封装', 'SMA'], ['工作温度', '-55 ~ +150 ℃']],
    desc: 'SMAJ12A 单向 TVS 二极管，400W 峰值脉冲功率，12V 工作电压，用于电源输入端浪涌与 ESD 防护。'
  },
  {
    id: 'C1022', name: 'SMBJ5.0A', brand: 'Littelfuse', brandCn: '力特',
    cat: 'discrete', cat2: '二极管器件', cat3: 'TVS/ESD静电浪涌保护', art: 'smd', pkg: 'SMB (DO-214AA)', weight: 0.1, mpq: 3000, unit: '个',
    price: 0.29, stock: 96000, sold: 8600, flags: [],
    params: [['类型', 'TVS 瞬态抑制（单向）'], ['Vbr', '6.4 ~ 7.0 V'], ['Vwm', '5 V'],
             ['Ppk', '600 W'], ['封装', 'SMB'], ['工作温度', '-55 ~ +150 ℃']],
    desc: 'SMBJ5.0A 600W 单向 TVS，5V 工作电压，常用于 USB 接口、MCU IO 口的浪涌防护。'
  },
  {
    id: 'C1023', name: '0805 10μF 25V X5R', brand: 'Samsung', brandCn: '三星电机',
    cat: 'passive', cat2: '电容器', cat3: 'MLCC片式电容', art: 'smd', pkg: '0805 (2012)', weight: 0.005, mpq: 2000, unit: '个',
    price: 0.046, stock: 1820000, sold: 320000, flags: ['hot'],
    tags: ['MLCC 常用'], accessories: ['C1024'], orderStock: 0, leadTime: '',
    params: [['容值', '10 μF'], ['耐压', '25 V'], ['介质', 'X5R'], ['精度', '±10%'],
             ['封装', '0805'], ['工作温度', '-55 ~ +85 ℃']],
    desc: '三星 0805 10μF/25V X5R 贴片陶瓷电容，大容量小体积，用于电源去耦与滤波。注意 X5R 直流偏压下容值会衰减，精密滤波建议留余量。'
  },
  {
    id: 'C1024', name: '0603 100nF 50V X7R', brand: 'Yageo', brandCn: '国巨',
    cat: 'passive', cat2: '电容器', cat3: 'MLCC片式电容', art: 'smd', pkg: '0603 (1608)', weight: 0.002, mpq: 4000, unit: '个',
    price: 0.0085, stock: 6200000, sold: 860000, flags: [],
    params: [['容值', '100 nF'], ['耐压', '50 V'], ['介质', 'X7R'], ['精度', '±10%'],
             ['封装', '0603'], ['工作温度', '-55 ~ +125 ℃']],
    desc: '国巨 0603 100nF/50V X7R，IC 电源脚标准去耦电容，-55~125℃ 宽温稳定，是 BOM 里用量最大的元件之一。'
  },
  {
    id: 'C1025', name: '0805 10KΩ 1% 1/8W', brand: 'Yageo', brandCn: '国巨',
    cat: 'passive', cat2: '电阻器', cat3: '片式电阻', art: 'smd', pkg: '0805 (2012)', weight: 0.005, mpq: 5000, unit: '个',
    price: 0.0062, stock: 8600000, sold: 1240000, flags: [],
    params: [['阻值', '10 kΩ'], ['精度', '±1%'], ['功率', '1/8 W'], ['温漂', '±100 ppm/℃'],
             ['封装', '0805'], ['工作温度', '-55 ~ +155 ℃']],
    desc: '国巨 0805 厚膜贴片电阻 10KΩ ±1%，上拉/下拉、分压最常用阻值，编带盘装适合 SMT 贴片。'
  },
  {
    id: 'C1026', name: '1206 0.1Ω 1% 合金采样电阻', brand: 'UniOhm', brandCn: '厚声',
    cat: 'passive', cat2: '电阻器', cat3: '采样电阻与分流器', art: 'smd', pkg: '1206 (3216)', weight: 0.01, mpq: 4000, unit: '个',
    price: 0.028, stock: 324000, sold: 42600, flags: [],
    params: [['阻值', '0.1 Ω'], ['精度', '±1%'], ['功率', '1 W'], ['温漂', '±50 ppm/℃'],
             ['封装', '1206'], ['类型', '合金电流采样']],
    desc: '1206 合金电流采样电阻，0.1Ω ±1%、1W 功率、低温漂，用于电源输出电流检测与电池管理。'
  },
  {
    id: 'C1027', name: '10μH 2A 功率电感', brand: 'Sunlord', brandCn: '顺络电子',
    cat: 'passive', cat2: '电感与变压器', cat3: '功率型电感', art: 'ind', pkg: 'CD54 (5.8×5.2mm)', weight: 0.35, mpq: 1500, unit: '个',
    price: 0.23, stock: 142000, sold: 18600, flags: [],
    params: [['电感量', '10 μH'], ['额定电流', '2 A'], ['直流电阻', '68 mΩ'],
             ['精度', '±20%'], ['类型', '绕线屏蔽'], ['工作温度', '-40 ~ +125 ℃']],
    desc: '顺络 CD54 绕线功率电感，10μH/2A，磁屏蔽结构漏磁小，是 DC-DC 降压电路的常用储能电感。'
  },
  {
    id: 'C1028', name: '220μF 25V 铝电解电容', brand: 'NCC', brandCn: '黑金刚',
    cat: 'passive', cat2: '电容器', cat3: '片式铝电解电容', art: 'cap', pkg: '插件 D8×12mm', weight: 1.2, mpq: 500, unit: '个',
    price: 0.36, stock: 86000, sold: 12400, flags: [],
    params: [['容值', '220 μF'], ['耐压', '25 V'], ['精度', '±20%'], ['寿命', '8000 h @ 105℃'],
             ['ESR', '低阻抗'], ['封装', '直插 D8×12']],
    desc: '黑金刚低阻抗铝电解电容，220μF/25V，105℃ 长寿命 8000 小时，用于电源输入输出滤波与储能。'
  },
  {
    id: 'C1029', name: 'DS18B20', brand: 'Maxim', brandCn: '亚德诺',
    cat: 'memory', cat2: '感测器件', cat3: '温度感测器件', art: 'sot', pkg: 'TO-92', weight: 0.2, mpq: 2000, unit: '个',
    price: 3.90, stock: 62800, sold: 9400, flags: ['hot'],
    params: [['类型', '单总线数字温度传感器'], ['测温范围', '-55 ~ +125 ℃'], ['精度', '±0.5 ℃ (-10~85℃)'],
             ['分辨率', '9 ~ 12 bit 可设'], ['供电', '3.0 ~ 5.5 V'], ['接口', '1-Wire']],
    desc: 'DS18B20 单总线数字温度传感器，无需外部 ADC，一根数据线可挂多颗，出厂唯一 64 位 ID，广泛用于测温、恒温控制、冷链监测。'
  },
  {
    id: 'C1030', name: 'MPU-6050', brand: 'TDK InvenSense', brandCn: 'TDK 应美盛',
    cat: 'memory', cat2: '感测器件', cat3: '姿态陀螺感测', art: 'ic', pkg: 'QFN-24', weight: 0.06, mpq: 5000, unit: '个',
    price: 6.80, stock: 23400, sold: 3820, flags: [],
    params: [['类型', '六轴姿态传感器'], ['陀螺量程', '±250 ~ ±2000 °/s'], ['加速度量程', '±2 ~ ±16 g'],
             ['接口', 'I2C / SPI'], ['供电', '2.375 ~ 3.46 V'], ['内置', 'DMP 运动处理单元']],
    desc: 'MPU-6050 集成三轴陀螺仪与三轴加速度计，内置 DMP 可硬件解算姿态，广泛用于无人机、平衡车、体感手柄。'
  },
  {
    id: 'C1031', name: 'USB Type-C 16P 母座', brand: 'Luxshare', brandCn: '立讯精密',
    cat: 'conn', cat2: '接插件', cat3: 'USB接插件', art: 'usb', pkg: 'SMD 贴板式', weight: 0.25, mpq: 1000, unit: '个',
    price: 0.58, stock: 286000, sold: 42600, flags: ['hot'],
    tags: ['热销接口件'], accessories: ['C1032'], orderStock: 0, leadTime: '',
    params: [['针数', '16 Pin'], ['接口', 'USB 2.0 Type-C'], ['额定电流', '3 A'],
             ['插拔寿命', '10000 次'], ['安装方式', '沉板 SMD'], ['工作温度', '-30 ~ +85 ℃']],
    desc: '16Pin USB Type-C 母座，支持正反插与 3A 供电，沉板贴片安装，适用于小家电、开发板、消费电子的充电与数据接口。'
  },
  {
    id: 'C1032', name: '2.54mm 单排排针 1×40P', brand: 'BOOMELE', brandCn: '博穆',
    cat: 'conn', cat2: '接插件', cat3: '排针座', art: 'header', pkg: '直插 1×40P', weight: 8.5, mpq: 1000, unit: '个',
    price: 0.19, stock: 620000, sold: 186000, flags: [],
    params: [['间距', '2.54 mm'], ['针数', '1 × 40P'], ['针长', '11.5 mm'],
             ['材质', '黄铜镀金'], ['额定电流', '3 A'], ['工作温度', '-40 ~ +105 ℃']],
    desc: '2.54mm 标准单排排针，40 针可掰断使用，黄铜镀金针脚抗氧化，用于模块引出、调试接口、DUPPONT 连接。'
  },
  {
    id: 'C1033', name: 'KF301-2P 接线端子', brand: 'KEFA', brandCn: '科发',
    cat: 'conn', cat2: '接插件', cat3: '螺钉压接端子排', art: 'header', pkg: '直插 5.08mm', weight: 2.5, mpq: 500, unit: '个',
    price: 0.26, stock: 142000, sold: 26400, flags: [],
    params: [['间距', '5.08 mm'], ['位数', '2P'], ['额定电流', '15 A'],
             ['额定电压', '300 V'], ['接线方式', '螺钉压接'], ['可接线径', '22 ~ 14 AWG']],
    desc: 'KF301 螺钉式接线端子，5.08mm 间距 2 位，15A 大电流承载，用于电源输入、电机接线、工业控制板。'
  },
  {
    id: 'C1034', name: 'SRD-05VDC-SL-C 继电器', brand: 'Songle', brandCn: '松乐',
    cat: 'emech', cat2: '继电器件', cat3: '功率型继电器', art: 'relay', pkg: 'DIP 5 脚', weight: 5, mpq: 100, unit: '个',
    price: 1.38, stock: 76400, sold: 12800, flags: [],
    params: [['线圈电压', '5 V DC'], ['触点形式', 'SPDT (1C)'], ['触点容量', '10 A / 250VAC'],
             ['线圈功率', '0.36 W'], ['吸合时间', '≤10 ms'], ['电气寿命', '10 万次']],
    desc: '松乐 SRD 系列 5V 继电器，10A/250VAC 触点容量，一组转换触点，是智能开关、家电控制最常用的继电器。'
  },
  {
    id: 'C1035', name: 'TLP521-1 光耦', brand: 'Toshiba', brandCn: '东芝',
    cat: 'opto', cat2: '光电耦合器', cat3: '晶体管输出型光耦', art: 'dip', pkg: 'DIP-4', weight: 0.5, mpq: 100, unit: '个',
    price: 0.48, stock: 96000, sold: 14200, flags: [],
    params: [['类型', '光电晶体管耦合器'], ['隔离电压', '5000 Vrms'], ['CTR', '50 ~ 600%'],
             ['正向电流', '25 mA'], ['集电极电压', '55 V'], ['封装', 'DIP-4']],
    desc: 'TLP521-1 通用光耦，5000Vrms 隔离电压，用于强弱电隔离、开关量输入检测、PLC 数字量通道。'
  },
  {
    id: 'C1036', name: 'LM7805CT', brand: 'TI', brandCn: '德州仪器',
    cat: 'power', cat2: '电源管理与稳压', cat3: 'LDO线性稳压器', art: 'to220', pkg: 'TO-220', weight: 2, mpq: 45, unit: '个',
    price: 1.20, stock: 86400, sold: 19600, flags: [],
    params: [['类型', '线性稳压 LDO'], ['输出电压', '5.0 V 固定'], ['最大电流', '1.5 A'],
             ['压差', '2 V @ 1A'], ['输入电压', '≤ 35 V'], ['工作温度', '0 ~ +125 ℃']],
    desc: 'LM7805 三端固定稳压器，5V/1.5A 输出，外围极简、抗干扰强，适合继电器、显示模块等对纹波敏感的负载。压差较大，输入电压高时注意散热。'
  },
  {
    id: 'C1037', name: '0.96 寸 OLED 显示屏 SSD1306', brand: '中景园', brandCn: '中景园电子',
    cat: 'opto', cat2: '显示面板', cat3: 'OLED显示面板', art: 'oled', pkg: '模块 4Pin', weight: 4, mpq: 100, unit: '个',
    price: 8.60, stock: 28600, sold: 6200, flags: ['new'],
    params: [['尺寸', '0.96 英寸'], ['分辨率', '128 × 64'], ['驱动 IC', 'SSD1306'],
             ['接口', 'I2C (4Pin)'], ['供电', '3.3 ~ 5 V'], ['颜色', '白光 / 蓝光可选']],
    desc: '0.96 寸 OLED 显示模块，SSD1306 驱动、128×64 分辨率、I2C 四线接口，自发光无背光、对比度高，是仪表与便携设备最常用的小屏。'
  },
  {
    id: 'C1038', name: 'TTP223 单键触摸模块', brand: 'Generic', brandCn: '通用',
    cat: 'module', cat2: '功能模块板', cat3: '其他功能模组', art: 'module', pkg: '模块 3Pin', weight: 1.5, mpq: 200, unit: '个',
    price: 1.15, stock: 64200, sold: 9800, flags: [],
    params: [['功能', '单通道电容触摸'], ['供电', '2.0 ~ 5.5 V'], ['输出', '高低电平可选'],
             ['灵敏度', '可调（板载电容）'], ['功耗', '低功耗模式 <3 μA'], ['尺寸', '11×15 mm']],
    desc: 'TTP223 电容式单键触摸模块，可直接替代机械按键，支持自锁/点动模式切换，用于面板开关、玩具、小家电。'
  },
  {
    id: 'C1039', name: 'SS8050 直插三极管', brand: 'CJ', brandCn: '长电科技',
    cat: 'discrete', cat2: '晶体管与MOS管', cat3: 'BJT三极管', art: 'dip', pkg: 'TO-92', weight: 0.2, mpq: 1000, unit: '个',
    price: 0.052, stock: 480000, sold: 96000, flags: [],
    params: [['类型', 'NPN 三极管'], ['Vceo', '25 V'], ['Ic', '1.5 A'],
             ['hFE', '120 ~ 400'], ['功耗', '1 W'], ['封装', 'TO-92']],
    desc: 'SS8050 直插 NPN 三极管，1.5A 集电极电流，TO-92 封装便于手工焊接与打样验证。'
  },
  {
    id: 'C1040', name: 'NRF24L01+ 2.4G 无线模块', brand: 'Nordic', brandCn: 'Nordic',
    cat: 'module', cat2: '无线与通信模块', cat3: '射频模组', art: 'module', pkg: '模块 8Pin', weight: 3, mpq: 100, unit: '个',
    price: 5.40, stock: 42600, sold: 7400, flags: [],
    params: [['频段', '2.4 GHz ISM'], ['速率', '250k / 1M / 2M bps'], ['通信距离', '开阔 100 m'],
             ['接口', 'SPI'], ['供电', '1.9 ~ 3.6 V'], ['通道数', '125 个可跳频']],
    desc: 'NRF24L01+ 2.4G 无线收发模块，SPI 接口、低功耗、支持多点组网与自动重传，适合遥控、无线传感网络。'
  }
];

/* ---------- 品牌库（品牌页数据源） ---------- */
const BRANDS = [
  {
    name: 'TI', cn: '德州仪器', en: 'Texas Instruments', origin: '美国', site: 'https://www.ti.com.cn', logo: 'brandimg/4832215.jpg',
    main: ['模拟 IC', '电源管理', '运放/比较器', 'MCU'],
    desc: '全球最大的模拟半导体厂商之一，产品线覆盖电源管理、信号链、嵌入式处理器与无线连接。运放、基准源、DC-DC 等通用型号现货充足，是工业与汽车电子设计的常用选择。'
  },
  {
    name: 'ST', cn: '意法半导体', en: 'STMicroelectronics', origin: '瑞士', site: 'https://www.st.com',
    main: ['STM32 MCU', '功率器件', 'MEMS 传感器', '汽车电子'],
    desc: 'STM32 系列的母公司，ARM Cortex-M 生态最完整的供应商之一。除 MCU 外，在 MOSFET、IGBT、MEMS 传感器和车载芯片领域也有很高的市场份额。'
  },
  {
    name: 'Infineon', cn: '英飞凌', en: 'Infineon Technologies', origin: '德国', site: 'https://www.infineon.com', logo: 'brandimg/qm-infineon.jpg',
    main: ['功率 MOSFET', 'IGBT', '电源管理', '车规芯片'],
    desc: '功率半导体领域的主要玩家，MOSFET 与 IGBT 产品线覆盖面广，从消费级小信号管到工业大功率模块都有。IRF/IRL 系列是电源与电机驱动设计的常用料。'
  },
  {
    name: 'NXP', cn: '恩智浦', en: 'NXP Semiconductors', origin: '荷兰', site: 'https://www.nxp.com.cn', logo: 'brandimg/4832149.jpg',
    main: ['汽车电子', '安全芯片', 'MCU', '接口芯片'],
    desc: '汽车电子与安全识别领域的头部厂商，LPC/i.MX 系列 MCU 在工业与车载场景应用广泛，NFC 与安全认证芯片在门锁、支付终端里很常见。'
  },
  {
    name: 'Microchip', cn: '微芯科技', en: 'Microchip Technology', origin: '美国', site: 'https://www.microchip.com', logo: 'brandimg/4831150.jpg',
    main: ['PIC/AVR MCU', '模拟器件', '存储器', '无线模块'],
    desc: '8 位与 16 位 MCU 的老牌厂商，PIC 与 AVR 系列在工业控制、家电中大量使用。产品生命周期长，很多型号适合需要长期供货的工业项目。'
  },
  {
    name: 'Espressif', cn: '乐鑫科技', en: 'Espressif Systems', origin: '中国', site: 'https://www.espressif.com.cn', logo: 'brandimg/3621908.jpg',
    main: ['WiFi SoC', '蓝牙 SoC', 'ESP32 模组', 'ESP8266 模组'],
    desc: '国内物联网芯片代表厂商，ESP8266 / ESP32 系列把 WiFi 联网方案的成本压到极低，配套 SDK 与社区生态成熟，是智能家居与小型联网设备的主流选择。'
  },
  {
    name: 'GigaDevice', cn: '兆易创新', en: 'GigaDevice', origin: '中国', site: 'https://www.gigadevice.com.cn', logo: 'brandimg/4831876.jpg',
    main: ['GD32 MCU', 'NOR Flash', 'DRAM', '传感器'],
    desc: '国产 MCU 与存储的代表厂商。GD32 系列与 STM32 引脚兼容、主频更高，是现有 STM32 方案国产化替代的常见选项；NOR Flash 全球份额领先。'
  },
  {
    name: 'WCH', cn: '沁恒微电子', en: 'WCH', origin: '中国', site: 'https://www.wch.cn', logo: 'brandimg/4831616.jpg',
    main: ['USB 转串口', '以太网芯片', '蓝牙芯片', 'MCU'],
    desc: '接口芯片领域的国产厂商，CH340 系列 USB 转串口芯片几乎是开发板的标配。近年也在做 RISC-V 内核 MCU 与以太网 PHY。'
  },
  {
    name: 'Yageo', cn: '国巨', en: 'Yageo', origin: '中国台湾', site: 'https://www.yageo.com', logo: 'brandimg/4832326.jpg',
    main: ['贴片电阻', 'MLCC', '合金电阻', '天线'],
    desc: '全球被动元件主要供应商之一，厚膜电阻与 MLCC 产能规模大、交期稳定。常规阻值容值的通用料价格和供应都比较可控。'
  },
  {
    name: 'Samsung', cn: '三星电机', en: 'Samsung Electro-Mechanics', origin: '韩国', site: 'https://www.samsungsem.com', logo: 'brandimg/4831884.jpg',
    main: ['MLCC', '电感', '基板', '摄像头模组'],
    desc: 'MLCC 全球份额领先的厂商，高容值小尺寸产品线齐全。大容量陶瓷电容在消费电子与通信设备中使用广泛。'
  },
  {
    name: 'Murata', cn: '村田制作所', en: 'Murata', origin: '日本', site: 'https://www.murata.com', logo: 'brandimg/4832155.jpg',
    main: ['MLCC', '滤波器', '无线模块', '电感'],
    desc: '被动元件与射频器件的老牌日系厂商，MLCC 以高可靠性和小尺寸见长，射频滤波器与无线模块在通信与车载领域应用很多。'
  },
  {
    name: 'Sunlord', cn: '顺络电子', en: 'Sunlord', origin: '中国', site: 'https://www.sunlordinc.com',
    main: ['功率电感', '叠层电感', '磁珠', '变压器'],
    desc: '国产电感与磁性器件的主要供应商，功率电感在 DC-DC 电源方案中用量大，交期和价格相比日系更有优势。'
  },
  {
    name: 'MPS', cn: '芯源系统', en: 'Monolithic Power Systems', origin: '美国', site: 'https://www.monolithicpower.com', logo: 'brandimg/4832206.jpg',
    main: ['DC-DC 降压', 'DC-DC 升压', '电源模块', '电池管理'],
    desc: '专注电源管理的无晶圆厂半导体公司，高集成度降压/升压转换器在消费电子与工业设备中应用广泛，外围元件少、效率高。'
  },
  {
    name: 'Maxim', cn: '亚德诺（原美信）', en: 'Maxim Integrated (ADI)', origin: '美国', site: 'https://www.analog.com', logo: 'brandimg/4832428.jpg',
    main: ['接口芯片', '传感器', '电源管理', '时钟芯片'],
    desc: '原美信半导体，2021 年并入亚德诺（ADI）。RS-232/RS-485 接口芯片、DS18B20 温度传感器等型号在工业与仪表领域使用极广。'
  },
  {
    name: 'Littelfuse', cn: '力特', en: 'Littelfuse', origin: '美国', site: 'https://www.littelfuse.com', logo: 'brandimg/4831951.jpg',
    main: ['TVS 二极管', '保险丝', '压敏电阻', 'ESD 保护'],
    desc: '电路保护器件专业厂商，TVS 与保险丝产品线完整。SMAJ / SMBJ 等瞬态抑制二极管是电源与接口防护的常用料。'
  },
  {
    name: 'CJ', cn: '长电科技', en: 'JCET', origin: '中国', site: 'https://www.jcetglobal.com',
    main: ['二极管', '三极管', 'MOSFET', '封装测试'],
    desc: '国内封装测试龙头，同时供应分立器件成品。1N4148、SS34、S8050 这类通用二极管三极管性价比高，适合大批量生产使用。'
  }
];

/* 品牌视觉色（用于品牌字标与品牌墙） */
const BRAND_COLOR = {
  TI: '#C8102E', ST: '#03234B', Infineon: '#0A5CA8', NXP: '#007A33', Microchip: '#EE2E24',
  Espressif: '#E8432E', GigaDevice: '#1B5FA8', WCH: '#1A8C46', Yageo: '#00539B',
  Samsung: '#1428A0', Murata: '#E60012', Sunlord: '#0B4F9C', MPS: '#005EB8',
  Maxim: '#C8102E', Littelfuse: '#E4002B', CJ: '#1D4E89'
};

/* 品牌英文名 → 中文名 / 归属地 速查 */
const BRAND_MAP = {};
BRANDS.forEach((b) => { BRAND_MAP[b.name] = b; });

/* ---------- 应用方案 ---------- */
const SOLUTIONS = [
  {
    id: 'power', name: 'DC-DC 电源方案', icon: 'M13 3L6 13h5l-1 8 7-10h-5z',
    tag: '最常用',
    desc: '12V/24V 工业总线降压到 5V、3.3V，覆盖 1A 到 5A 输出档位。选型重点在输入耐压、开关频率与电感体积的平衡。',
    pains: ['输入浪涌打坏芯片：前端缺 TVS 与缓启动', '轻载效率低：固定频率方案在小电流时损耗大', '电感选小了：饱和电流不足导致输出电压塌陷'],
    notes: 'DC-DC 布局比选型更容易翻车。输入电容必须紧贴芯片 VIN 与 GND，反馈走线要远离电感，SW 节点铜箔面积要小。',
    parts: [['C1012', 1, 'MP1584 同步降压 3A，5V 输出主力'], ['C1027', 1, '10μH 功率电感，配套 MP1584'], ['C1019', 2, 'SS34 续流/防反接'], ['C1023', 4, '输入输出滤波电容'], ['C1021', 1, 'SMAJ12A 输入端浪涌防护']]
  },
  {
    id: 'mcu', name: 'MCU 最小系统', icon: 'M8 8h8v8H8zM12 3v5M12 16v5M3 12h5M16 12h5',
    tag: '基础',
    desc: 'STM32 / GD32 最小系统板的标准外围：复位、晶振、启动模式、SWD 调试口与去耦电容。',
    pains: ['复位脚没加电容：上电偶发不启动', '去耦电容离得远：ADC 采样跳动', '晶振负载电容算错：起振不稳定'],
    notes: '每个 VDD 引脚配一颗 100nF，位置在引脚 3mm 以内。BOOT0 下拉电阻不要省，否则可能进不了用户程序。',
    parts: [['C1001', 1, 'STM32F103C8T6 主控'], ['C1024', 6, 'VDD 去耦 100nF'], ['C1023', 2, '电源端 10μF'], ['C1025', 4, '复位/BOOT 上下拉 10K'], ['C1006', 1, 'CH340C USB 转串口']]
  },
  {
    id: 'iot', name: '物联网联网终端', icon: 'M4 9.5a12 12 0 0 1 16 0M7 13a8 8 0 0 1 10 0M10 16.5a4 4 0 0 1 4 0',
    tag: '热门',
    desc: 'ESP32 / ESP8266 联网节点：WiFi 配网、传感器采集、上报云平台，适合智能家居与小设备联网改造。',
    pains: ['供电不足：WiFi 发射瞬间电流冲到 500mA', '天线净空不够：信号差、丢包', '固件升级失败：Flash 分区没规划好'],
    notes: 'ESP32 发射瞬间电流可达 500mA，LDO 要留足余量并就近放 100μF 以上电容，否则会反复重启。天线正下方与周边禁止铺铜。',
    parts: [['C1004', 1, 'ESP32-WROOM-32E 主控模组'], ['C1011', 1, 'AMS1117-3.3 供电'], ['C1028', 2, '220μF 储能电容'], ['C1029', 1, 'DS18B20 温度采集'], ['C1031', 1, 'Type-C 供电与烧录口']]
  },
  {
    id: 'driver', name: '电机与继电器驱动', icon: 'M4 12h6l3-6 4 12 3-6h0',
    tag: '工业',
    desc: '小功率直流电机、继电器、电磁阀的驱动级：MOS 开关、续流保护、隔离与驱动电阻配置。',
    pains: ['没有续流二极管：关断瞬间击穿 MOS', '栅极电阻太小：开关太快导致 EMI 超标', '驱动电流不足：MCU IO 直接推不动 MOS'],
    notes: '感性负载关断会产生数倍于电源电压的反峰，续流二极管必须靠近负载端，不能用 PCB 走线代替。',
    parts: [['C1015', 2, 'IRF540N 功率 MOS'], ['C1019', 2, 'SS34 续流二极管'], ['C1017', 2, '2N7002 电平驱动'], ['C1018', 2, 'S8050 三极管放大'], ['C1034', 1, 'SRD-05VDC 继电器']]
  },
  {
    id: 'protect', name: '接口防护与隔离', icon: 'M12 2.8l7.2 2.6v6c0 4.4-3 7.8-7.2 9.8-4.2-2-7.2-5.4-7.2-9.8v-6z',
    tag: '可靠性',
    desc: 'USB、RS232、RS485 与外部 IO 口的浪涌、ESD 与共模干扰防护，工业现场必备。',
    pains: ['TVS 选型电压不对：正常工作就漏电发热', '地线没隔离：干扰从地串进主控', '压敏电阻老化：多次冲击后失效'],
    notes: 'TVS 的钳位电压必须低于被保护芯片的绝对最大额定值，同时高于正常工作电压的 1.2 倍，中间窗口很窄，选型要算清楚。',
    parts: [['C1022', 4, 'SMBJ5.0A 接口防护'], ['C1021', 2, 'SMAJ12A 电源防护'], ['C1035', 2, 'TLP521 光耦隔离'], ['C1007', 1, 'MAX3232 RS232 电平转换'], ['C1026', 2, '采样电阻']]
  }
];

/* 按 id 查找 */
function findProduct(id) { return PRODUCTS.find((p) => p.id === id); }

/* 阶梯价最低档 */
function minPrice(p) { return p.price * 0.82; }
