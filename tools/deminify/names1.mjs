// Rename map part 1: simulation / data / layout (bundle lines 177 - 15900)
export default {
  // ---- geometry / path following (177-367)
  x: 'pt', Le: 'dist2d', Re: 'lerpPt', ze: 'roundCorners', Be: 'dedupePts', Ve: 'PolyPath',
  S: 'makeLeg', He: 'ACCEL', Ue: 'DECEL', We: 'RouteFollower', Ge: 'angleDelta',
  // ---- Gonjiam hub layout + routes (368-509)
  Ke: 'GJ_SITE', qe: 'GJ_YARD', Je: 'GJ_BUILDING', Ye: 'GJ_SORT_XS', Xe: 'GJ_DOCK_XS', Ze: 'GJ_BAY_XS',
  Qe: 'GJ_INDUCT_XS', $e: 'GJ_BELT_Z', et: 'GJ_BELT_Z2', tt: 'GJ_INDUCT_PTS', nt: 'GJ_BELT_SPEED',
  rt: 'GJ_SORT_Z', it: 'GJ_SORT_Z2', at: 'GJ_STORAGE', ot: 'GJ_BELT', st: 'GJ_CHUTE_XS', ct: 'GJ_CHUTES',
  lt: 'GJ_CHUTE_Z_N', ut: 'GJ_CHUTE_Z_S', dt: 'GJ_LANE', ft: 'GJ_ENTRY', pt: 'GJ_LANE_N', mt: 'GJ_LANE_S',
  C: 'HIGHWAY', ht: 'GJ_GATE_Z', gt: 'VAN_DIMS', _t: 'TRUCK_DIMS', vt: 'VAN_BOX_SLOTS', yt: 'GJ_DOCK_STOP_Z',
  bt: 'YARD_DRIVE', xt: 'YARD_REVERSE', St: 'gjExitRoute', Ct: 'gjBayInbound', wt: 'gjBayExit',
  Tt: 'gjDockInbound', Et: 'gjDockExit', Dt: 'gjChuteInbound', Ot: 'gjChuteExit', kt: 'offsetPolar',
  At: 'gjYardInbound', jt: 'gjYardExit',
  // ---- i18n (510-535)
  Mt: 'LANG_KEY', Nt: 'globalScope', Pt: 'detectLang', Ft: 'LANG', It: 'isEn', w: 'tr', T: 'pick', Lt: 'setLang', E: 'plural',
  // ---- Icheon FC layout (536-617)
  Rt: 'IC_YARD_DRIVE', zt: 'IC_YARD_REVERSE', Bt: 'IC_ROAD_DRIVE', Vt: 'IC_FAST_DRIVE', D: 'IC_LAYOUT',
  Ht: 'icBayInbound', Ut: 'icBayExit', Wt: 'icReeferInbound', Gt: 'icReeferExit',
  // ---- Incheon sub-terminal layout (618-693)
  O: 'IN_LAYOUT', Kt: 'IN_VAN_SLOTS', qt: 'inDockApproachPts', Jt: 'inDockInbound', Yt: 'inDockExit',
  Xt: 'inVanInbound', Zt: 'inVanExit',
  // ---- Town (last mile) layout (694-859)
  k: 'TW_LAYOUT', Qt: 'twNorthBlockPts', $t: 'twSouthBlockPts', en: 'aptLabel', tn: 'TW_STOPS',
  nn: 'TW_ROW_NORTH', rn: 'TW_ROW_SOUTH', an: 'TW_ROW_VILLA', on: 'TW_ZONE_PLANS', sn: 'buildTownRoute',
  // ---- Busan port layout (860-893)
  A: 'BS_LAYOUT', cn: 'bsInbound', ln: 'bsExit',
  // ---- highway network (894-973)
  un: 'makeInterchange', dn: 'INTERCHANGES', fn: 'HIGHWAY_EDGE_X', pn: 'HIGHWAY_DRIVE', mn: 'RAMP_DRIVE',
  hn: 'interchangeX', gn: 'highwayRoute',
  // ---- sites + content data (974-1893)
  j: 'SITES', _n: 'SITE_ORDER', vn: 'NETWORK_VIEW', yn: 'FLOW_LINKS', bn: 'DELIVERY_NOTES', xn: 'SITE_REPORTS',
  Sn: 'ADDRESS_CASES', Cn: 'MANIFEST_CASES', wn: 'CARRIERS', Tn: 'ITEMS', En: 'DRIVER_NAMES', Dn: 'SHOP_NAMES',
  On: 'DISTRICTS', kn: 'MANAGER',
  // ---- random (1894-1923)
  An: 'seededRandom', jn: 'rng', Mn: 'pickOne', Nn: 'randInt', Pn: 'makePlate', Fn: 'makeParcelNo', In: 'JEV',
  // ---- port sim (1924-2729)
  M: 'PORT_LAYOUT', Ln: 'PORT_BLOCK_SLOTS', Rn: 'SHIP_SLOTS', zn: 'CONTAINER_COLORS', Bn: 'CONTAINER_WHITE',
  Vn: 'CONTAINER_ACCENT', Hn: 'PORT_MANIFESTS', Un: 'SHIPS', Wn: 'PORT_WORK_PERIOD', Gn: 'PORT_CRANE_COUNT', Kn: 'PortSim',
  // ---- hub sorter sim (2730-3199)
  N: 'SORTER_LAYOUT', qn: 'SORTER_STRAIGHT', Jn: 'SORTER_ARC', Yn: 'SORTER_LOOP_LEN', Xn: 'SORTER_PITCH',
  Zn: 'SORTER_DESTS', Qn: 'SORTER_DEST_NAMES', $n: 'SORTER_DEST_WEIGHTS', er: 'sorterPosAt', tr: 'sorterSFromX',
  nr: 'sorterSFromXBack', rr: 'CHUTE_XS', ir: 'CHUTE_S_BY_DEST', ar: 'CHUTE_Z', or: 'CHUTE_END_Z', sr: 'FEED_Z',
  cr: 'INDUCT_PT', lr: 'INDUCT_PT2', ur: 'INDUCT_PATH', dr: 'INDUCT_SPEED', fr: 'BOX_GAP', pr: 'CHUTE_PATHS',
  mr: 'pathLen', hr: 'pointAlongPath', gr: 'CHUTE_PATH_LENS', _r: 'INDUCT_PATH_LEN', vr: 'HubSorterSim',
  // ---- airport layout + sim (3200-3899)
  P: 'AP_LAYOUT', yr: 'AP_DOCK_STOP_Z', br: 'AP_YARD_DRIVE', xr: 'AP_YARD_REVERSE', Sr: 'apDockInbound', Cr: 'apDockExit',
  wr: 'AP_ULD_OFFSET', Tr: 'AP_TUG_SPEED', Er: 'TAXI_DRIVE', Dr: 'PUSHBACK_DRIVE', Or: 'taxiLoopPath',
  kr: 'AP_STAND_PITCH', Ar: 'AP_STAND_Z', jr: 'AP_ULD_PITCH', Mr: 'AirportSim',
  // ---- town life sim (3900-4638)
  Nr: 'MOVER_COLORS', Pr: 'MOTO_COLORS', Fr: 'HAIR_COLORS', Ir: 'TW_ROAD_W_X', Lr: 'TW_ROAD_E_X', Rr: 'TW_APT_ROAD_N_Z',
  zr: 'TW_APT_ROAD_S_Z', Br: 'TW_STORE_PT', Vr: 'TownLifeSim',
  // ---- background traffic + collision helpers (4639-4838)
  Hr: 'HIGHWAY_LANES', Ur: 'CAR_COLORS', Wr: 'BG_CARRIERS', Gr: 'HIGHWAY_HALF', Kr: 'BackgroundTraffic', qr: 'SpatialGrid',
  Jr: 'obbDist2', Yr: 'obbDist', Xr: 'scanAhead', Zr: 'nearestAhead', Qr: 'overlaps', $r: 'speedForGap',
  // ---- incidents (4839-5134)
  ei: 'INCIDENT_LINKS', ti: 'LINK_NAMES', ni: 'LINK_POS', ri: 'incidentSpeedFactor', ii: 'linkOfLeg', ai: 'INCIDENT_FEED',
  // ---- sea / air journeys (5135-5737)
  oi: 'SEA_STAGES', si: 'AIR_STAGES', ci: 'rngJourney', li: 'pickJourney', ui: 'JOURNEY_STAGE_SEC', di: 'SeaJourney',
  fi: 'AIR_ITEMS', pi: 'AIR_DESTS', mi: 'AirJourney',
  // ---- customer service sim (5738-6715)
  hi: 'rngCs', gi: 'pickCs', _i: 'INQUIRY_TYPES', vi: 'RETURN_REASONS', yi: 'RETURN_DISPOSITIONS', bi: 'DROP_PLACES',
  xi: 'RESCHEDULE_WHEN', Si: 'RETURN_ITEMS', Ci: 'CUSTOMER_NAMES', wi: 'INQUIRY_TEXTS', Ti: 'RETURN_TEXTS',
  Ei: 'RETURN_STAGES', Di: 'parseReturnText', Oi: 'triageReturn', ki: 'CustomerServiceSim',
  // ---- cold chain sim (6716-7037)
  Ai: 'fmtClockCold', ji: 'rngCold', Mi: 'pickCold', Ni: 'COLD_MODES', Pi: 'COLD_ACTIONS', Fi: 'COLD_FAULT_TEXTS',
  Ii: 'COLD_BENIGN_TEXTS', Li: 'ColdChainSim',
  // ---- customs sim (7038-7284)
  Ri: 'rngCustoms', zi: 'HS_CHAPTERS', Bi: 'CUSTOMS_PERIOD', Vi: 'HS_RULES', Hi: 'classifyHs', Ui: 'CustomsSim',
  // ---- address fix sim (7285-7590)
  Wi: 'rngAddr', Gi: 'pickAddr', Ki: 'STOP_ALIASES', qi: 'normalizeAddr', Ji: 'bigrams', Yi: 'addrSimilarity',
  Xi: 'addrCandidates', Zi: 'ADDR_ERROR_KINDS', Qi: 'makeAddrCase', $i: 'addrUnitHint', ea: 'decideAddr', ta: 'AddressFixSim',
  // ---- zones sim (7591-7703)
  na: 'ZONE_PLANS', ra: 'ZONE_VANS', ia: 'routeLenCache', aa: 'routeLen', oa: 'routePts', sa: 'vanLoadByZone',
  ca: 'planCost', la: 'planBoxes', ua: 'planBalance', da: 'optimizeZones', fa: 'ZonesSim',
  // ---- carbon sim (7704-7936)
  pa: 'FUEL_RATES', ma: 'VEHICLE_NAMES', ha: 'EF_ROAD', ga: 'EF_SEA', _a: 'EF_AIR', va: 'LEG_KM', ya: 'airKmFor',
  ba: 'carbonBaseline', xa: 'CarbonSim',
  // ---- solar sim (7937-8020)
  Sa: 'SOLAR_SITES', Ca: 'GRID_EF', wa: 'SUN_HOURS', Ta: 'WEATHER_YIELD', Ea: 'solarYield', Da: 'SolarSim',
  // ---- Daejeon layout (8021-8089)
  Oa: 'DJ_YARD_DRIVE', ka: 'DJ_YARD_REVERSE', F: 'DJ_LAYOUT', Aa: 'DJ_DOCK_STOP_Z', ja: 'djDockInbound', Ma: 'djDockExit',
  Na: 'djYardInbound', Pa: 'djYardToDock',
  // ---- Icheon lines (8090-8203)
  I: 'IC_LINES_LAYOUT', Fa: 'IcheonLinesSim',
  // ---- rest areas (8204-8317)
  Ia: 'REST_DRIVE', La: 'REST_SLOW', Ra: 'restSlots', za: 'rangeArr', Ba: 'REST_AREAS', Va: 'restAreaAhead',
  Ha: 'restEntryRoute', Ua: 'restExitRoute', Wa: 'restSlipPts', Ga: 'findRestArea',
  // ---- promises sim (8318-8577)
  Ka: 'PROMISE_EARLY_K', qa: 'PROMISE_LATE_K', Ja: 'clampEta', Ya: 'PROMISE_BUFFER', Xa: 'DELAY_CAUSES', Za: 'round5min', Qa: 'PromisesSim',
  // ---- approvals sim (8578-8875)
  $a: 'fmtClockApproval', eo: 'ACTION_TYPES', to: 'MANAGER_LABEL', no: 'ApprovalsSim',
  // ---- driver messages (8876-9146)
  ro: 'fmtClockDriver', io: 'DRIVER_MSG_TYPES', ao: 'DELAY_BUCKETS', oo: 'DELAY_MINUTES', so: 'DRIVER_TEXTS',
  co: 'parseDriverText', lo: 'DriverMessagesSim',
  // ---- vessel notices (9147-9300)
  uo: 'VESSEL_NOTICE_TYPES', fo: 'VESSEL_DELAY_H', po: 'VESSEL_NOTICE_GAP', mo: 'VESSEL_TEXTS', ho: 'parseVesselText', go: 'VesselNoticesSim',
  // ---- dock schedule / gate log (9301-9563)
  _o: 'DOCK_SLOT_SEC', vo: 'DockScheduleSim', yo: 'GATE_SITES', bo: 'GATE_LOG_MAX', xo: 'GateLogSim',
  // ---- history / replay (9564-9910)
  So: 'VEHICLE_PHASES', Co: 'SHIP_PHASES', wo: 'HIST_VEH_FIELDS', To: 'HIST_FORK_FIELDS', Eo: 'HIST_ROBOT_FIELDS',
  Do: 'HIST_MOVER_FIELDS', Oo: 'HIST_EQUIP_FIELDS', ko: 'HIST_AIR_FIELDS', Ao: 'HIST_STEP', jo: 'HIST_FRAMES',
  Mo: 'lerp', No: 'lerpAngle', Po: 'HistorySim',
  // ---- rail (9911-10176)
  L: 'RAIL_LAYOUT', Fo: 'RAIL_BOX_COLORS', Io: 'RAIL_PHASE_LABELS', Lo: 'wagonX', Ro: 'RailSim',
  // ---- town piles (10177-10265)
  zo: 'TW_PILE_STOPS', Bo: 'RECYCLE_IDS', Vo: 'RECYCLE_POS', Ho: 'TownPilesSim',
  // ---- Daejeon warehouse sim (10266-11226)
  Uo: 'rngDj', Wo: 'pickDj', Go: 'DJ_RACKS', Ko: 'DJ_LANES', qo: 'rackX', Jo: 'rackSideX', Yo: 'rackBayZ', Xo: 'rackLevelY',
  Zo: 'pad2', Qo: 'DJ_QC_TEXTS', $o: 'parseQcText', es: 'DJ_WORKER_NAMES', ts: 'IDLE_LABEL', ns: 'DaejeonWarehouseSim',
  // ---- world sim (11227-15779)
  rs: 'DEFAULT_CLOCK', is: 'wallClockSec', as: 'vehicleHalfLen', os: 'inRect', ss: 'vehicleInRect', cs: 'inRectPad',
  ls: 'BLOCKER_SLOTS', us: 'blockerBuf', ds: 'packBlockers', fs: 'relaxPositions', R: 'rngWorld', ps: 'rngCargo',
  ms: 'CARGO_ITEMS', z: 'sim',
  // ---- UI store + replay (15780-15900)
  B: 'useUi', hs: 'startReplay', gs: 'stopReplay', _s: 'tickReplay',
};
