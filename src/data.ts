import { SimulatedEnvironment, HardwareComponent, NotificationItem } from './types';

export const ENVIRONMENTS: SimulatedEnvironment[] = [
  {
    id: 'home',
    name: 'Modern Smart Home',
    description: 'A luxurious off-grid residential home with gas stove appliances, an active solar inverter, battery bank, and private electrical rooms.',
    hazards: ['gas', 'fire', 'smoke', 'electrical', 'battery', 'water', 'voltage'],
    aegisPosition: 'Mounted securely near the kitchen entryway and the main electrical breaker panel.',
    responseTime: '0.42 Seconds',
    specs: ['Battery Power Backup', '12V Valve Actuator Control', 'Relay Power Interrupter']
  },
  {
    id: 'kitchen',
    name: 'Commercial Restaurant Kitchen',
    description: 'A high-throughput professional restaurant kitchen with a bank of high-pressure gas burners, extensive exhaust hood shafts, and deep fryers.',
    hazards: ['gas', 'fire', 'smoke', 'electrical'],
    aegisPosition: 'Wall-mounted adjacent to the master gas regulator bank and fire suppression head.',
    responseTime: '0.38 Seconds',
    specs: ['Direct Hood Fan Relay Activation', 'High-Temp Thermal Probe', 'Dual-Valve Isolation']
  },
  {
    id: 'factory',
    name: 'Industrial Factory Floor',
    description: 'A busy heavy-manufacturing site with high-current pneumatic lines, robotic tooling arms, active solvent tanks, and chemical delivery pumps.',
    hazards: ['smoke', 'fire', 'electrical', 'chemical', 'water', 'voltage'],
    aegisPosition: 'Housed in an IP65 industrial enclosure adjacent to the central PLC rack cabinet.',
    responseTime: '0.51 Seconds',
    specs: ['4-20mA Current Loop Support', 'Chemical Gas Monitor Connection', 'Three-Phase Trip Line Relay']
  },
  {
    id: 'warehouse',
    name: 'Logistics Warehouse',
    description: 'A sprawling storage facility housing sensitive dry goods, lithium-powered forklift charging bays, and automated sorting conveyor grids.',
    hazards: ['smoke', 'fire', 'battery'],
    aegisPosition: 'Pillar-mounted at 2.5m elevation in the forklift charging quadrant.',
    responseTime: '0.45 Seconds',
    specs: ['Air Flow Monitoring', 'Multi-Cell Thermal Array', 'High-Output Alarm Siren Control']
  },
  {
    id: 'ev_garage',
    name: 'Electric Vehicle Garage',
    description: 'An indoor parking zone with dual 22kW fast-charging stations, high-capacity lithium home battery reserves, and vehicle under-carriage bays.',
    hazards: ['fire', 'smoke', 'electrical', 'battery', 'voltage'],
    aegisPosition: 'Mounted centered between primary charger ports for immediate physical isolation hookup.',
    responseTime: '0.35 Seconds',
    specs: ['EV Charger Interlock Relay', 'Dual-Channel Current Transducer', 'Auto-Ventilation Shutter Controller']
  }
];

export const HARDWARE_COMPONENTS: HardwareComponent[] = [
  {
    id: 'front_cover',
    name: 'Front Enclosure Cover',
    purpose: 'Protective industrial casing with visual indicators.',
    howItWorks: 'Injection-molded from high-impact, fire-retardant UV-stabilized ABS plastic. Snaps and screws securely to protect internals.',
    whyItExists: 'Guarantees IP54 water and dust resistance, enabling deployment in harsh industrial, kitchen, or domestic environments.',
    input: 'Physical impact, dust, ambient heat',
    output: 'Environmental shielding, sealed protection',
    specs: ['Material: Polycarbonate/ABS blend', 'Flammability: UL94 V-0', 'Sealing: EPDM Rubber Gasket'],
    contribution: 'Shields delicate electronics from physical damage, cooking grease, water splashes, and static discharge.',
    offsetX: 0,
    offsetY: -140,
    zOrder: 16
  },
  {
    id: 'lcd_display',
    name: 'OLED System Status LCD',
    purpose: 'Real-time local visual telemetry readout.',
    howItWorks: 'A high-contrast, low-power monochrome OLED display that communicates directly with the ESP32 via I2C protocol.',
    whyItExists: 'Ensures the system can be configured, tested, and audited entirely offline, with zero dependence on a mobile network.',
    input: 'I2C Screen commands from ESP32',
    output: 'Visual text status, live risk readings, system logs',
    specs: ['Resolution: 128x64 pixels', 'Technology: High-contrast PMOLED', 'Interface: I2C (400kHz bus)'],
    contribution: 'Provides instant, non-volatile safety state indications like SAFE, ANALYZING, WARNING, or CRITICAL directly on the physical unit.',
    offsetX: 0,
    offsetY: -100,
    zOrder: 15
  },
  {
    id: 'status_leds',
    name: 'RGB Status LEDs',
    purpose: 'Instant ambient diagnostic & hazard alarm lighting.',
    howItWorks: 'High-luminance addressable WS2812B RGB LEDs driven by pulse-width modulation (PWM) from the microprocessor.',
    whyItExists: 'Enables immediate peripheral visibility of the safety status from across a large room, factory floor, or dark kitchen.',
    input: '1-Wire serial data from ESP32 core',
    output: 'Deep Green (Safe), Pulsing Amber (Analyzing), Solid Red (Emergency)',
    specs: ['LED Type: WS2812B SMD5050', 'Luminance: 1200mcd (Red), 2500mcd (Green)', 'Power: 5V DC supply'],
    contribution: 'Acts as the primary visual status pulse. Breathes in healthy mode; flashes intensely during emergencies.',
    offsetX: -60,
    offsetY: -80,
    zOrder: 14
  },
  {
    id: 'esp32_core',
    name: 'ESP32-S3 Microcontroller Core',
    purpose: 'The central offline intelligence brain.',
    howItWorks: 'Dual-core 32-bit Tensilica Xtensa LX7 running a deterministic bare-metal real-time OS (FreeRTOS) with secure local state loops.',
    whyItExists: 'Runs our local Edge AI risk estimation model, processes raw analog/digital sensor lines, and triggers outputs in milliseconds.',
    input: 'ADC sensor inputs, I/O signals, 5V DC power',
    output: 'DAC control lines, high/low logic gates, I2C logs',
    specs: ['CPU Speed: 240 MHz Dual-Core', 'Flash Memory: 16MB QSPI', 'SRAM: 8MB PSRAM'],
    contribution: 'Executes the core logical safety loops. It is the decider. Operates 100% offline, guaranteeing logic runs even if the internet goes down.',
    offsetX: 0,
    offsetY: -30,
    zOrder: 13
  },
  {
    id: 'custom_pcb',
    name: 'Multilayer Industrial PCB',
    purpose: 'Secure mechanical and electrical routing foundation.',
    howItWorks: 'A 4-layer FR4 glass epoxy board with thick 2oz copper traces, dedicated ground planes, and physical high-voltage isolation slots.',
    whyItExists: 'Eliminates loose wiring failures, prevents signal noise, and safely routes high mains power away from low-voltage digital chips.',
    input: 'All module terminal connections',
    output: 'Inter-module traces and power routing',
    specs: ['Layers: 4 Layers (FR4)', 'Copper Weight: 2oz/sqft', 'Surface Finish: ENIG (Electroless Nickel Immersion Gold)'],
    contribution: 'Provides the physical layout linking power, relays, processors, and sensor terminals together in a rugged, vibration-proof build.',
    offsetX: 0,
    offsetY: 10,
    zOrder: 12
  },
  {
    id: 'relay_module',
    name: 'Dual High-Current Relay Module',
    purpose: 'Physical isolation of mains power systems during faults.',
    howItWorks: 'Electromagnetic SPDT relays driven by opto-isolated low-signal transistors. Separates high AC voltage from ESP32 lines.',
    whyItExists: 'Instantly cuts power to electrical outlets, charging stations, or gas valves to prevent electrical fire ignition.',
    input: '5V digital logic signal from ESP32 core',
    output: 'Physical mechanical contact opening/closing',
    specs: ['Rating: 30A @ 250V AC / 30V DC', 'Isolation Voltage: 4000V AC (Optocoupler)', 'Response Time: < 10 milliseconds'],
    contribution: 'The muscle of the system. Allows low-voltage chips to safely kill or activate high-power electrical circuits instantly.',
    offsetX: 70,
    offsetY: -20,
    zOrder: 11
  },
  {
    id: 'motor_driver',
    name: 'H-Bridge Motor Valve Driver',
    purpose: 'Controls high-torque motorized physical actuators.',
    howItWorks: 'A solid-state dual H-bridge motor driver (TB6612FNG) that regulates direction and voltage sent to motorized shutoff valves.',
    whyItExists: 'Required to supply high starting current to mechanical ball valves, gas regulators, or automatic water main valves.',
    input: 'Logic direction and PWM speed lines',
    output: 'Dual-polarity 12V high-current DC output',
    specs: ['Peak Current: 3.2A', 'Operating Voltage: 12V DC input', 'Protection: Overcurrent & thermal shutdown'],
    contribution: 'Drives the high-torque motorized valve, physically shutting off the gas supply pipeline when a leak is detected.',
    offsetX: -70,
    offsetY: -20,
    zOrder: 10
  },
  {
    id: 'bms_module',
    name: 'Smart Battery Management System (BMS)',
    purpose: 'Safe battery charging, balancing, and protection.',
    howItWorks: 'Monitors each individual lithium-ion cell voltage, pack current, temperature, and dynamically balances cells during charge.',
    whyItExists: 'Guarantees the battery backup remains 100% healthy, preventing cell overcharging or deep discharge that ruins cells.',
    input: '12V AC-DC charging line, individual cell taps',
    output: 'Balanced 11.1V battery power, status telemetry',
    specs: ['Configuration: 3S (3 series cells)', 'Overcharge Cutoff: 4.25V per cell', 'Overdischarge Cutoff: 2.7V per cell'],
    contribution: 'Ensures absolute safety of the internal backup battery, keeping it fully primed to take over the second AC mains power fails.',
    offsetX: 50,
    offsetY: 60,
    zOrder: 9
  },
  {
    id: 'battery_pack',
    name: 'Lithium-Ion Backup Battery Pack',
    purpose: 'Powers the entire device offline during grid blackout.',
    howItWorks: 'Three premium high-discharge 18650 lithium cells connected in series, storing raw electrical energy.',
    whyItExists: 'Ensures safety never depends on your local power grid. If an emergency cuts the power, AEGIS remains 100% active.',
    input: 'Regulated charge current from the BMS',
    output: '11.1V Nominal DC (capacity: 3400mAh)',
    specs: ['Cell Type: Premium NCR18650B', 'Capacity: 37.7 Wh', 'Runtime: Up to 24 hours active monitoring'],
    contribution: 'Acts as the auxiliary fuel tank. Keeps the system, sensors, alarm, and motor valve drivers running during total power loss.',
    offsetX: -50,
    offsetY: 60,
    zOrder: 8
  },
  {
    id: 'ac_dc_power',
    name: 'Mains AC-DC Power Supply',
    purpose: 'Converts high-voltage household power to low DC power.',
    howItWorks: 'A step-down, high-frequency flyback switching power supply that converts 110V/230V AC mains into stabilized 12V DC.',
    whyItExists: 'Allows the system to plug directly into standard wall outlets or be hardwired straight into the electrical cabinet.',
    input: '85V - 264V AC standard mains power',
    output: '12V DC, 3A highly regulated output',
    specs: ['Efficiency: 88%', 'Protection: Short circuit, Overload, Overvoltage', 'Isolation: Class II double reinforced'],
    contribution: 'Powers the system and charges the backup battery pack under normal, everyday operating conditions.',
    offsetX: 100,
    offsetY: 100,
    zOrder: 7
  },
  {
    id: 'dc_dc_buck',
    name: 'DC-DC Buck Converter',
    purpose: 'Efficiently steps down voltage for microchips.',
    howItWorks: 'A high-frequency synchronous step-down switcher (MP1584) that converts 12V battery power down to stable 5V and 3.3V lines.',
    whyItExists: 'Ensures the microcontrollers, display, and delicate digital sensors receive clean, ripple-free power without wasting energy.',
    input: '9V - 12V DC (variable battery/mains supply)',
    output: '5V DC and 3.3V DC (accuracy ±1.5%)',
    specs: ['Efficiency: Up to 94%', 'Switching Freq: 1.5 MHz', 'Continuous Current: 2A'],
    contribution: 'Supplies extremely stable low-voltage power to the ESP32 and sensor logic, protecting them from power spikes.',
    offsetX: -100,
    offsetY: 100,
    zOrder: 6
  },
  {
    id: 'terminal_blocks',
    name: 'Heavy-Duty Screw Terminals',
    purpose: 'Secure wiring connections for external sensors & valves.',
    howItWorks: 'High-quality phosphor bronze clamps with heavy steel screws, soldered directly into heavy copper PCB pads.',
    whyItExists: 'Ensures installers can quickly and securely wire in heavy-gauge cables for valves, exhaust fans, and external alarms.',
    input: 'Stripped copper conductor wires',
    output: 'Low-resistance physical contact interface',
    specs: ['Wire Gauge: 12 - 22 AWG', 'Voltage Rating: 300V AC', 'Current Rating: 20A per pole'],
    contribution: 'Ensures strong physical cable retention. Wiring will never shake loose, even near heavy vibrating machinery or kitchen fans.',
    offsetX: 0,
    offsetY: 150,
    zOrder: 5
  },
  {
    id: 'buzzer_alarm',
    name: 'High-Decibel Piezo Buzzer',
    purpose: 'Local audio warning speaker.',
    howItWorks: 'A piezoelectric ceramic disc driven by high-frequency square wave voltage, exciting air molecules to generate high decibels.',
    whyItExists: 'Instantly alerts anyone sleeping or working in the vicinity of extreme high risk, ensuring immediate human response.',
    input: '12V pulse-width mod digital signal',
    output: '95dB @ 10cm, highly piercing 3.1kHz alarm tone',
    specs: ['Sound Pressure: 95 decibels', 'Frequency: 3100 Hz', 'Current Draw: 25mA'],
    contribution: 'Provides the local audible voice. Loud enough to wake sleeping families or cut through loud industrial machinery noise.',
    offsetX: -80,
    offsetY: -110,
    zOrder: 4
  },
  {
    id: 'temp_sensor',
    name: 'Internal Temperature Probe',
    purpose: 'Monitors the internal circuit temperature.',
    howItWorks: 'An ultra-precise digital temperature sensor (TMP117) communicating over I2C with ±0.1°C accuracy.',
    whyItExists: 'Monitors the health of the custom PCB and the battery pack. Detects over-heating before components are damaged.',
    input: 'Ambient board thermal radiation',
    output: '16-bit digital temperature data over I2C',
    specs: ['Accuracy: ±0.1°C (-20°C to +50°C)', 'Power consumption: 3.5µA', 'Address: 7-bit I2C pin configurable'],
    contribution: 'Guarantees the system stays within safe thermal limits. If internal temperatures climb during charging, BMS speeds drop.',
    offsetX: 50,
    offsetY: -110,
    zOrder: 3
  },
  {
    id: 'cooling_channels',
    name: 'Vented Airflow Guide Rails',
    purpose: 'Passive cooling channels inside the chassis.',
    howItWorks: 'Precisely engineered physical air guides and ventilation grilles built directly into the rear and sides of the enclosure.',
    whyItExists: 'Forces cooler ambient air across the warm relays and BMS power transistors naturally, utilizing thermodynamic convection.',
    input: 'Convection heat currents from internal parts',
    output: 'Passive heat dissipation to outer atmosphere',
    specs: ['Chamber Volume: 45 cubic cm', 'Venting Area: 8.5 sq cm', 'Thermal Transfer: Convective airflow'],
    contribution: 'Keeps PCB and relays at optimal operating temperatures without needing a loud, high-maintenance cooling fan inside the device.',
    offsetX: 0,
    offsetY: 180,
    zOrder: 2
  },
  {
    id: 'rear_cover',
    name: 'Heavy-Duty Rear Mounting Base',
    purpose: 'Wall installation foundation and physical backplate.',
    howItWorks: 'Glass-reinforced fireproof nylon backing plate with integrated heavy metal mounting keyholes and cable routing channel guides.',
    whyItExists: 'Allows simple, secure wall-mounting. Provides structured paths to route thick mains cables safely.',
    input: 'Wall fasteners, physical mounting loads',
    output: 'Secure mechanical grip, wall isolation',
    specs: ['Material: PA66-GF30 (Glass-filled Nylon)', 'Tensile Strength: 120 MPa', 'Wall Offset: 10mm safety gap'],
    contribution: 'Secures the entire AEGIS platform to the wall. Separates high-voltage terminals from the building sheetrock or brick wall.',
    offsetX: 0,
    offsetY: 220,
    zOrder: 1
  }
];

export const APPLICATIONS_DATA = [
  {
    id: 'home',
    name: 'Smart Home',
    icon: 'Home',
    where: 'Utility closets, adjacent to kitchens, inside primary utility rooms.',
    hazards: 'LPG Gas leak from cylinders, cooking fires, electrical panel overloading, solar lithium battery overheating.',
    protects: 'Instantly shuts off motorized main gas valve, activates ceiling range hood exhaust fan, trips overloaded breaker relay.',
    benefit: 'Safeguards families while asleep, prevents residential gas explosions, isolates solar batteries before thermal runaway.',
    responseTime: '0.42s Response time'
  },
  {
    id: 'kitchen',
    name: 'Commercial Kitchen',
    icon: 'CookingPot',
    where: 'Directly above commercial gas burners, next to exhaust hood fan panels.',
    hazards: 'Industrial gas pipe ruptures, deep fryer oil fires, smoke ventilation failure.',
    protects: 'Actuates heavy 1-inch master solenoid gas shutoff valve, overrides exhaust fans to full speed, shuts off deep fryer power line.',
    benefit: 'Avoids costly automatic chemical powder discharges, protects kitchen staff, keeps insurance premiums low.',
    responseTime: '0.38s Response time'
  },
  {
    id: 'hotel',
    name: 'Luxury Hotel Rooms',
    icon: 'Hotel',
    where: 'Behind service access plates, or ceiling-integrated within utility hubs.',
    hazards: 'Water pipe bursts, HVAC electrical faults, smart bar gas leaks.',
    protects: 'Closes main plumbing solenoid valves, trips HVAC breaker, notifies front desk security database.',
    benefit: 'Prevents multi-floor catastrophic water flooding, saves millions in interior damage, preserves guest experience.',
    responseTime: '0.40s Response time'
  },
  {
    id: 'factory',
    name: 'Heavy Factory Floor',
    icon: 'Factory',
    where: 'Housed in wall panels beside industrial machines, PLC centers.',
    hazards: 'Three-phase electrical arc flash, combustible gas release, machine overload, chemical solvent vapor buildup.',
    protects: 'Trips main magnetic shunt-trip breaker, isolates localized heavy machinery, fires industrial exhaust systems.',
    benefit: 'Limits manufacturing downtime, protects workers from toxic inhalation, prevents devastating electrical fire damage.',
    responseTime: '0.51s Response time'
  },
  {
    id: 'warehouse',
    name: 'Logistics Warehouse',
    icon: 'Package',
    where: 'Mounted on heavy metal pillars inside forklift charging aisles.',
    hazards: 'Lithium battery charger thermal overload, packing paper dust smoldering.',
    protects: 'Isolates the 415V three-phase vehicle charger banks, starts auxiliary roof vents, fires local warning strobes.',
    benefit: 'Protects millions of dollars of physical inventory from smoke damage, isolates battery thermal emergencies.',
    responseTime: '0.45s Response time'
  },
  {
    id: 'hospital',
    name: 'Medical Ward / Labs',
    icon: 'Hospital',
    where: 'Anesthesia gas storage cages, laboratory equipment rooms.',
    hazards: 'Combustible gas buildup, electric lab centrifuge motor heating, water ingress near delicate high-power MRI rooms.',
    protects: 'Closes oxygen/nitrogen reserve cylinders, sounds a soft silent nurse station chime, safely cuts non-critical lab breakers.',
    benefit: 'Ensures absolute sterile environment safety, isolates volatile laboratory fires without disrupting critical hospital wards.',
    responseTime: '0.39s Response time'
  },
  {
    id: 'school',
    name: 'Educational Campus',
    icon: 'School',
    where: 'Chemistry classrooms, cafeteria kitchens, electrical distribution vault.',
    hazards: 'Chemistry lab burner leaks, electrical wire short-circuits in older infrastructure.',
    protects: 'Cuts master gas valve for chemistry lab benches, disables local sub-panels, issues voice evacuation prompts.',
    benefit: 'Protects student populations, provides reliable automated responses when teachers are focused on student safety.',
    responseTime: '0.44s Response time'
  },
  {
    id: 'office',
    name: 'Commercial Building',
    icon: 'Building',
    where: 'Main server closets, elevator control rooms, HVAC system intake blocks.',
    hazards: 'Server rack battery swelling, HVAC damper fire spread, main distribution frame short circuits.',
    protects: 'Cuts power to faulty server grid, shuts dampers to prevent toxic smoke from circulating through the building, trips HVAC.',
    benefit: 'Avoids server room Halon/FM200 deployment, prevents toxic smoke inhalation, keeps corporate data centers intact.',
    responseTime: '0.48s Response time'
  },
  {
    id: 'ev',
    name: 'Electric Vehicle Space',
    icon: 'Car',
    where: 'Directly behind EV home charger nodes or in the car charging bay.',
    hazards: 'EV charger cable overcurrent, home battery thermal buildup, garage carbon monoxide rise.',
    protects: 'Cuts power to the charging vehicle, activates heavy high-CFM garage exhaust fans, flashes warning lights.',
    benefit: 'Halts EV thermal runaway progression before chemical fire starts, vents lethal toxic gases from household garage.',
    responseTime: '0.35s Response time'
  },
  {
    id: 'fuel',
    name: 'Fuel / Gas Storage Yard',
    icon: 'Fuel',
    where: 'Zone-1 explosion-proof rated secondary containment frames.',
    hazards: 'Volatile fuel vapor leaks, static spark discharge, local pump overheating.',
    protects: 'Engages rapid deluge water spray barrier, shuts pneumatic valves, fires high-output ATEX explosion sirens.',
    benefit: 'Prevents explosive fuel vapor clouds from igniting, isolates pressurized storage vessels instantly.',
    responseTime: '0.31s Response time'
  }
];

export const FAQ_DATA = [
  {
    q: "What happens during a complete grid power failure?",
    a: "AEGIS features an internal, high-capacity Lithium-Ion backup battery pack managed by a smart BMS. In the event of a blackout or power outage, AEGIS automatically activates auxiliary power inside of 1 microsecond. The device remains 100% active, continuing to monitor sensors, trigger alarm sirens, and operate physical high-torque shutoff valves for up to 24 hours of continuous offline security."
  },
  {
    q: "Does AEGIS require an active internet connection to protect my facility?",
    a: "Absolutely not. Our core philosophy is: 'Safety should never depend on the internet.' Traditional smart home devices process data in the cloud and fail when Wi-Fi is lost. AEGIS runs a local, deterministic real-time OS (FreeRTOS) and an offline Edge decision engine on its dual-core ESP32 chip. It processes sensors, calculates hazard risks, and fires physical protective relays entirely offline. The internet is only used for sending notifications to your phone, never for making critical safety decisions."
  },
  {
    q: "Can AEGIS be installed in older homes or retrofitted into existing buildings?",
    a: "Yes, AEGIS is designed specifically with backward-compatibility in mind. It works with standard wireless smart sensors or standard wired analog/digital sensors. Our physical motorized valve actuators fit standard quarter-turn brass ball valves on existing LPG cylinder regulators or gas lines, requiring zero plumbing modifications. The heavy-duty terminal blocks on the PCB accommodate standard wire sizes, making it an easy, non-invasive installation."
  },
  {
    q: "How often do the physical sensors need to be tested or calibrated?",
    a: "The ESP32 microcontroller continuously performs internal background diagnostics (self-test loops) on the custom PCB circuitry, battery health, and connected sensor line resistances every 60 seconds. On the AEGIS Connect mobile app, you can view real-time calibration charts. The physical unit also features an official 'Test' button to simulate hazard states and a 'Reset' button. We recommend pressing the physical 'Test' button once every 6 months to cycle the motorized valves and relays."
  },
  {
    q: "Can multiple AEGIS devices work together to protect a large building?",
    a: "Yes. Multiple AEGIS devices can be linked together locally using a secure offline mesh radio network (ESP-NOW) or over local Wi-Fi. If an AEGIS device in the main warehouse detects an electrical fault and isolates power, it can broadcast an alert to adjacent units, activating secondary exhaust systems or warning sirens in other areas of the facility automatically."
  },
  {
    q: "What makes the AEGIS hardware design robust and 'manufacturable'?",
    a: "AEGIS was designed in collaboration with award-winning industrial engineers. The casing is made from UV-stabilized, high-impact, flame-retardant PC/ABS plastic with a sealed EPDM rubber gasket. The circuit layout is a 4-layer multilayer FR4 PCB with isolated high-voltage clearance slots, premium relays with optical isolation, and solid-state motor drivers. It features high-quality heavy-duty screw terminal blocks, proper physical vents for passive thermal convection, and secure wall-mounting backplates."
  }
];
