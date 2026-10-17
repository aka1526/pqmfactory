// Rename map part 2: three.js helpers + 3D scene (bundle lines 15901 - 39148)
export default {
  // ---- materials / geometry caches / primitives (15901-16036)
  vs: 'matCache', V: 'getMat', ys: 'getMapMat', H: 'UNIT_BOX', bs: 'UNIT_PLANE', xs: 'geoCache', Ss: 'cachedGeo',
  Cs: 'roundedBoxGeo', U: 'cylGeo', ws: 'sphereGeo', Ts: 'coneGeo', Es: 'torusGeo',
  W: 'Box', Ds: 'RBox', Os: 'Cyl', G: 'Slab',
  // ---- palette (16037-16062)
  K: 'PAL',
  // ---- uv helpers (16063-16112)
  ks: 'frameCounters', As: 'everyNth', js: 'boxUvGeo', Ms: 'planeUvGeo', Ns: 'texClones', Ps: 'cloneTex',
  // ---- canvas textures (16113-16789)
  Fs: 'FONT_STACK', Is: 'pendingFontTex', Ls: 'texCache', Rs: 'canvasTex', zs: 'fontStr', Bs: 'fitFont',
  Vs: 'splitTwoLines', Hs: 'drawFitText', Us: 'fitFontLines', Ws: 'roundRectPath', Gs: 'drawCarrierLogo',
  Ks: 'CARRIER_EN', qs: 'liveryTex', Js: 'rearTex', Ys: 'corrugatedTex', Xs: 'roofTex', Zs: 'shutterTex',
  Qs: 'labelTex', $s: 'paintTex', ec: 'signTex', tc: 'roofLogoTex', nc: 'windowTex', rc: 'glowTex', ic: 'beltTex',
  ac: 'loadTex', oc: 'palletSideTex', sc: 'stripeTex', cc: 'containerTex', lc: 'meshTex', uc: 'chargerScreenTex',
  dc: 'reeferLiveryTex', fc: 'containerSideWhiteTex', pc: 'amrPodTex', mc: 'solarTex', hc: 'buildAtlas',
  gc: 'fontStrAtlas', _c: 'fitFontAtlas',
  // ---- env shader + env store (16790-16954)
  vc: 'ENV_UNIFORMS', yc: 'CUT_UNIFORMS', bc: 'markCut', xc: 'useEnv', q: 'ENV_LIGHT', Sc: 'ENV_VARYING', Cc: 'ENV_VERT',
  wc: 'ENV_FRAG_HEAD', Tc: 'ENV_FRAG_BODY', Ec: 'envFlags', Dc: 'envOnBeforeCompile', Oc: 'envCacheKey',
  kc: 'patchEnvMaterial', Ac: 'patchEnvTree', jc: 'markWindows', Mc: 'markLamp',
  // ---- town atlas (16955-17213)
  Nc: 'TOWN_END_NUMS', Pc: 'SIGNS', Fc: 'atlasCells', Ic: 'atlasRef', Lc: 'townAtlas', Rc: 'atlasUv', zc: 'atlasMatRef',
  Bc: 'atlasLitMatRef', Vc: 'atlasMat', Hc: 'atlasLitMat', Uc: 'AtlasQuad', Wc: 'signCell', Gc: 'officeMatRef',
  Kc: 'aptMatRef', qc: 'corrMatRef', Jc: 'officeWindowMat', Yc: 'aptWindowMat', Xc: 'corrugatedMat', Zc: 'tiledTex',
  Qc: 'DecalPlane', $c: 'Decal', el: 'DecalSpots',
  // ---- Gonjiam buildings (17214-18361)
  tl: 'GjHubBuilding', nl: 'GjStorageHall', rl: 'OfficeBlock', il: 'SiteSign', al: 'Silo', ol: 'Warehouse', sl: 'LampPost',
  cl: 'GateBarrier', ll: 'SolarArray', ul: 'hazardMatRef', fl: 'greenMatRef', dl: 'hazardMat', pl: 'greenMat', ml: 'asphaltMat', hl: 'whiteMat', gl: 'yellowMat',
  _l: 'DashedLine', vl: 'LaneBox', yl: 'GjRoads',
  // ---- terrain data (18662-18922)
  bl: 'SITE_RECTS', xl: 'inAnySite', Sl: 'rectHitsSite', Cl: 'INFILL_SPLIT_X', wl: 'ROAD_HALF_W', Tl: 'infillCache',
  El: 'infillParcels', Dl: 'HIGHWAY_RECT', Ol: 'roadRect', kl: 'rectsOverlap', Al: 'localRoadsCache', jl: 'localRoads',
  Ml: 'roadRects', Nl: 'RIVER_PTS', Pl: 'treeSpots', Fl: 'BLOSSOM_COLORS', Il: 'treeGeos', Ll: 'lowPolyTreeGeo',
  // ---- trees / fence (18923-19086)
  Rl: 'Trees', zl: 'fenceMatRef', Bl: 'fenceMat', Vl: 'Fence',
  // ---- vehicle / prop models (19087-20471)
  Hl: 'newParts', Ul: 'glassMat', Wl: 'darkMat', Gl: 'chromeMat', Kl: 'Wheel', ql: 'Cab', Jl: 'useLiveryMat',
  Yl: 'VanModel', Xl: 'WingBodyModel', Zl: 'BoxTruckModel', Ql: 'CarModel', $l: 'ReeferModel', eu: 'TrailerModel',
  tu: 'TractorModel', nu: 'ContainerBox', ru: 'BoxStack', iu: 'tyreMat', au: 'Worker', ou: 'PalletLoad', su: 'PalletDeck',
  cu: 'ParcelCage', lu: 'ForkliftModel', uu: 'Charger', du: 'Marker', fu: 'TrafficCone', pu: 'flattenToGeometry', J: 'Baked',
  // ---- fleet (20472-21170)
  mu: 'TownAptBlocks', hu: 'ContainerStacks', gu: 'BG_CAR_KINDS', _u: 'bgCarIndex', vu: 'BackgroundCars', yu: 'selectProps',
  bu: 'palletSlotProps', xu: 'WingBody', Su: 'BoxTruck', Cu: 'Van', wu: 'Reefer', Tu: 'Trailer', Eu: 'Tractor',
  Du: 'Vehicle', Ou: 'Vehicles', ku: 'Forklift', Au: 'Forklifts', ju: 'Chargers', Mu: 'StagedPallets', Nu: 'DockDoors',
  Pu: 'BOX_COLORS', Fu: 'SorterBoxes', Iu: 'DoorsAndDocks',
  // ---- people / robot labels (21171-21367)
  Lu: 'PERSON_NAMES', Ru: 'hashStr', zu: 'siteAt', Bu: 'STAFF_ROLE_RE', Vu: 'isIdleLabel', Hu: 'describePerson',
  Uu: 'townAreaName', Wu: 'listPeople', Gu: 'podId', Ku: 'podLocation', qu: 'ROBOT_TASKS', Ju: 'listRobots',
  // ---- status / format helpers (21368-22230)
  Yu: 'pad2b', Y: 'fmtClock', X: 'fmtNum', Xu: 'PHASE_LABELS', Zu: 'WORK_LABELS', Qu: 'vehicleStatus', $u: 'DROP_LABELS',
  ed: 'DROP_SHORT', td: 'vehicleKindName', nd: 'vehicleService', rd: 'siteCode', id: 'vehicleSlotLabel', ad: 'isOnSiteRoute',
  od: 'vehicleEta', sd: 'cargoProgress', cd: 'cargoDoneCount', ld: 'cargoSummary', ud: 'FORKLIFT_LABELS', dd: 'forkliftStatus',
  fd: 'forkliftDetail', pd: 'palletStatus', md: 'selectionSite', hd: 'selectionStatus', gd: 'aircraftStatus',
  _d: 'craneStatus', vd: 'craneName', yd: 'dockInfo', bd: 'vehicleTimeline', xd: 'STORY_STEPS', Sd: 'storyStepLabel',
  Cd: 'storyStopName', wd: 'siteActivity', Td: 'promiseLabel', Ed: 'ROUTE_BLUE', Dd: 'selectionSize', Od: 'selectionHeading',
  kd: 'palletPos', Ad: 'selectionPos',
  // ---- selection overlays (22231-22996)
  jd: 'SelectBox', Md: 'SelectionMarker', Nd: 'FollowRing', Pd: 'PillLabel', Fd: 'buildLineGeo', Id: 'RouteLine',
  Ld: 'StoryArrows', Rd: 'CHIP_MAX', zd: 'OFFSITE_PHASES', Bd: 'NO_POINTER', Vd: 'CHIP_OFFSET', Hd: 'chipStatus',
  Ud: 'VehicleChips', Wd: 'HIDDEN', Gd: 'BLOCK_LABELS', Kd: 'BLOCK_CENTER_X', qd: 'PortChips', Jd: 'SiteChips',
  Yd: 'JourneyTag', Xd: 'JourneyTags', Zd: 'KIND_COLORS', Qd: 'NetworkFlows', $d: 'arrowTex', ef: 'LINK_BY_KEY', tf: 'RED',
  nf: 'FlowLines',
  // ---- ship (22997-23366)
  rf: 'roundedRectShape', af: 'hullShape', of: 'extrudeRounded', sf: 'shipNameTex', cf: 'funnelTex', lf: 'Ship',
  // ---- canvas art (23367-23688)
  uf: 'drawLines', df: 'drawScaled', ff: 'AD_PAINTERS', pf: 'AD_KEYS', mf: 'adTex', hf: 'tiledTex2', gf: 'fontStr2',
  _f: 'lockerTex', vf: 'rollersTex', yf: 'wheelSorterTex',
  // ---- Icheon / shared structures (23689-24955)
  bf: 'IcFcBuilding', xf: 'RollerConveyor', Sf: 'PalletizerArm', Cf: 'ControlCabinet', wf: 'Workbench', Tf: 'StorageHall',
  Ef: 'SorterLine', Df: 'BoomConveyor', Of: 'SmallOffice', kf: 'AptTower', Af: 'BikeRack', jf: 'ShopHouse', Mf: 'ShopRow',
  Nf: 'ParcelLocker', Pf: 'GuardPost', Ff: 'Playground', If: 'StreetLamp', Lf: 'BusStop', Rf: 'GantrySign', zf: 'StsCrane',
  Bf: 'LightMast', Vf: 'ReachStacker',
  // ---- Busan port structures (24956-25307)
  Hf: 'SEA_UNIFORMS', Uf: 'Sea', Wf: 'AgvCarrier', Gf: 'ArmgCrane', Kf: 'TerminalTractor', qf: 'XrayScanner', Jf: 'PortGate',
  Yf: 'QuayWall', Xf: 'ControlTower',
  // ---- highway lamps / signs (25308-25719)
  Zf: 'INTERCHANGE_XS', Qf: 'nearInterchange', $f: 'lampSpots', ep: 'LAMP_SPOTS', tp: 'lampPoolTex', np: 'HighwayLamps',
  rp: 'LampPools', ip: 'adMat', ap: 'Billboard', op: 'Billboards', sp: 'InterchangeSigns', cp: 'HighwayBarriers',
  // ---- gas station (25720-25897)
  lp: 'GasStation',
  // ---- rail yard structures (25898-26155)
  up: 'railSleeperTex', dp: 'RAIL_GAUGE_HALF', fp: 'railMat', pp: 'RailTrack', mp: 'RailBuffer', hp: 'RailSignal',
  gp: 'Locomotive', _p: 'RailWagon', vp: 'RmgCrane', yp: 'RailLightMast', bp: 'RailStopSign',
  // ---- Icheon site (26156-26426)
  xp: 'icAsphaltMat', Sp: 'icWhiteMat', Cp: 'icYellowMat', wp: 'ParkingLot', Tp: 'ParkingStripes', Ep: 'LaneLines',
  Dp: 'IcAmrGrid', Op: 'IcSite',
  // ---- Incheon / town / Busan sites (26427-27305)
  kp: 'InSite', Ap: 'TownRoads', jp: 'OFFSHORE_SHIPS', Mp: 'BerthShip', Np: 'OffshoreShips', Pp: 'BsSite', Fp: 'BsYardStacks',
  Ip: 'RailYard',
  // ---- Gonjiam yard (27306-27441)
  Lp: 'GjYard', Rp: 'manholeTex', zp: 'GjSigns',
  // ---- rail animation (27442-27562)
  Bp: 'RAIL_MESH_COUNT', Vp: 'RAIL_WAGON_BOXES', Hp: 'RMG_Z', Up: 'RAIL_OFFMAP_X', Wp: 'RailTrain',
  // ---- site flows (27563-28295)
  Gp: 'visibleVehicles', Kp: 'firstVehicleSel', qp: 'isArrivingPhase', Jp: 'gjFlow', Yp: 'IC_LINES', Xp: 'icFlow', Zp: 'inFlow',
  Qp: 'twFlow', $p: 'bsFlow', em: 'apFlow', tm: 'djFlow', nm: 'networkFlow', rm: 'siteFlow',
  // ---- flow strip (29726-30001)
  a_: 'FLOW_ICONS', o_: 'FLOW_STEP_MS', s_: 'focusFlowStep', c_: 'FlowStrip', l_: 'FLOW_CAM_OFFSETS', u_: 'FLOW_CAM_NUDGE',
  d_: 'FLOW_CAM_DIST', f_: 'FLOW_WIDE_STEPS', p_: 'FlowStepChips',
  // ---- bridge (30002-30107)
  m_: 'BRIDGE', h_: 'bridgeHeightAt', g_: 'BridgeRamp', __: 'Bridge',
  // ---- off-map traffic (30108-30292)
  v_: 'OffmapCars', y_: 'OffmapCity', x_: 'TollGate', b_: 'TollGates', S_: 'tollMatRef', C_: 'tollMat',
  // ---- terrain (30422-30818)
  w_: 'WORLD_RECT', T_: 'WORLD_EDGE_X', E_: 'hash2', D_: 'noise2', O_: 'terrainNoise', k_: 'smoothStep', A_: 'RIVER_CURVE',
  j_: 'riverDist', M_: 'riverWidthAt', N_: 'terrainHeight', P_: 'TERRAIN_COLORS', F_: 'buildTerrainGeo', I_: 'colorTerrain',
  L_: 'Terrain', R_: 'riverBankPts', z_: 'River', B_: 'RiverBridges', V_: 'WorldEdges', H_: 'TerrainGroup',
  // ---- Gonjiam sorter (30819-31130)
  U_: 'SORT_BOX_COLORS', W_: 'SORT_BOX_COUNT', G_: 'shoeSorterTex', K_: 'chuteRollersTex', q_: 'IcLinesSorter',
  J_: 'IcLineBoxes', Y_: 'IcCartons', X_: 'IcLines',
  // ---- site animations (31131-31594)
  Z_: 'GateBarriers', Q_: 'DockPallets', $_: 'DockLevelers', ev: 'POD_COLORS', tv: 'IcAmrs', nv: 'NetworkPins',
  rv: 'IN_BOX_COLORS', iv: 'InSorterBoxes', av: 'InDockDoors', ov: 'InVanSlots', sv: 'InAnimations',
  // ---- port animation (31595-31948)
  cv: 'containerMat', lv: 'PortContainers', uv: 'useContainerMesh', dv: 'StsCraneRig', fv: 'Agv', pv: 'ArmgCraneRig',
  mv: 'XrayBeam', hv: 'PortTractors', gv: 'PortAnimations', _v: 'RailWagonBoxes', vv: 'RailAnimations', yv: 'TownPiles',
  // ---- hub sorter 3D (31949-32726)
  bv: 'HUB_SORTER_RECT', xv: 'SORTER_GRAY', Sv: 'SORTER_GRAY2', Cv: 'sorterFrameMat', wv: 'SorterRail', Tv: 'SorterRails',
  Ev: 'SorterTurn', Dv: 'SorterLabel', Ov: 'HubSorter', kv: 'HUB_BOX_COLORS', Av: 'HUB_ORANGE', jv: 'HUB_PURPLE',
  Mv: 'HUB_BOX_COUNT', Nv: 'noSnowMat', Pv: 'HUB_STATE_COLORS', Fv: 'HubTotes', Iv: 'HubSorterBoxes', Lv: 'HubParcels',
  Rv: 'HubJevScanner', zv: 'HubSorterGroup',
  // ---- incidents 3D (32727-32848)
  Bv: 'IncidentMarker', Vv: 'IncidentTag', Hv: 'Incidents',
  // ---- airport site (32849-33557)
  Uv: 'tiledTex3', Wv: 'fontStr4', Gv: 'apPaintTex', Kv: 'Runway', qv: 'RunwayLights', Jv: 'Apron', Yv: 'CargoTerminal',
  Xv: 'AirportTower', Zv: 'Hangar', Qv: 'FireStation', $v: 'FuelFarm', ey: 'Windsock', ty: 'ApronLights',
  ny: 'AP_CAR_COLORS', ry: 'AirportRoads',
  // ---- aircraft (33715-34447)
  iy: 'FUSELAGE_R', ay: 'FUSELAGE_LEN', oy: 'fontStr5', sy: 'fuselageProfile', cy: 'fuselageTex', ly: 'finTex',
  uy: 'wingShape', dy: 'tailShape', fy: 'Engine', py: 'LandingGear', my: 'Aircraft', hy: 'AircraftRig', gy: 'ULD_COUNT',
  _y: 'Ulds', vy: 'UldLoader', yy: 'DollyTrain', by: 'Pushback', xy: 'AirportAnimations',
  // ---- town people (34448-34977)
  Sy: 'Mat4', Cy: 'tmpMat4', wy: 'tmpMat4b', Ty: 'tmpQuat', Ey: 'UP', Dy: 'tmpVec', Oy: 'tmpVec2', ky: 'tmpColor', Ay: 'RIGHT',
  jy: 'People', My: 'Moto', Ny: 'DeliveryRobot', Py: 'Drone', Fy: 'DroneHub', Iy: 'Movers',
  // ---- town parcels (34978-35144)
  Ly: 'PILE_COLORS', Ry: 'PILE_COUNT', zy: 'stopDropPos', By: 'lockerPos', Vy: 'LOCKER_CELLS', Hy: 'LOCKER_ORDER',
  Uy: 'ParcelPiles', Wy: 'LockerDoors', Gy: 'RecycleBins', Ky: 'TownParcels',
  // ---- town buildings (35145-35932)
  qy: 'glassBlueMat', Jy: 'MixedUseBuilding', Yy: 'Pharmacy', Xy: 'PostCenter', Zy: 'PostBox', Qy: 'Park', $y: 'ParkedVan',
  eb: 'ParkedBike', tb: 'MailCart', nb: 'Bench', rb: 'Planter', ib: 'FireHydrant', ab: 'Bollard', ob: 'Villa', sb: 'Church',
  cb: 'ParkedCar', lb: 'SIDEWALK', ub: 'CURB', db: 'TOWN_CAR_COLORS', fb: 'TOWN_SHOPS', pb: 'TW_CHURCH_PT', mb: 'TW_PARK_PT',
  hb: 'Crosswalk', gb: 'TownParkedCars', _b: 'TownShops',
  // ---- town streets (35933-36298)
  vb: 'TownStreets', yb: 'TownRecycle', bb: 'TownGates', xb: 'TownStreetCars', Sb: 'TownDroneHub', Cb: 'TownSite',
  // ---- infill (36299-36699)
  wb: 'FACTORY_NAMES', Tb: 'FACTORY_ROOFS', Eb: 'FACTORY_ACCENTS', Db: 'INFILL_CAR_COLORS', Ob: 'infillLots', kb: 'Factory',
  Ab: 'WarehouseLot', jb: 'ParkingArea', Mb: 'Field', Nb: 'PADDY_COLORS', Pb: 'Paddy', Fb: 'Infill', Ib: 'InstancedFleet',
  Lb: 'localRoadMat', Rb: 'LocalRoads',
  // ---- local roads (36700-36828)
  zb: 'rampPath', Bb: 'RampRoads',
  // ---- environment (36829-37456)
  Vb: 'SEASON_LABELS', Hb: 'TIME_LABELS', Ub: 'WEATHER_LABELS', Wb: 'seasonOf', Gb: 'DAYLIGHT', Kb: 'timeOfDay',
  qb: 'weatherFor', Jb: 'HOUR_FOR_TIME', Yb: 'secondsOfDay', Xb: 'resolveEnv', Zb: 'sunPosition', Qb: 'SKY_COLORS',
  $b: 'envPalette', ex: 'lerpHex', tx: 'tmpColor2', nx: 'EnvTransition', rx: 'FogTuner', ix: 'Lights', ax: 'Sky',
  ox: 'STAR_COUNT', sx: 'SNOW_COUNT', cx: 'useCameraAnchor', lx: 'Stars', ux: 'Snowfall', dx: 'Environment',
  // ---- rest area (37457-37944)
  fx: 'restAsphaltMat', px: 'restGravelMat', mx: 'Strip', hx: 'fitFontRest', gx: 'restSignTex', _x: 'restRoofSignTex',
  vx: 'RestSign', yx: 'RestArea', bx: 'RestAreaCars', xx: 'RestTags', Sx: 'RestAreas', Cx: 'djAsphaltMat',
  // ---- Daejeon site (37945-38783)
  Q: 'DJ_BUILDING', wx: 'DJ_CX', Tx: 'DJ_CZ', Ex: 'DJ_W', Dx: 'DJ_D', Ox: 'DJ_BAY_W', kx: 'DJ_SKYLIGHTS', Ax: 'DjSite',
  jx: 'DjRacks', Mx: 'DjRoof', Nx: 'DjWarehouseShell', Px: 'DJ_PALLET_COLORS', Fx: 'DjPallets', Ix: 'ReachTruckModel',
  // ---- camera rig (38784-39034)
  Lx: 'CAM_MIN_POLAR', Rx: 'CAM_MAX_POLAR', zx: 'CAM_DIST', Bx: 'siteCamTarget', Vx: 'orbitPos', Hx: 'InvalidateOnEnv',
  Ux: 'SimTicker', Wx: 'CameraRig', Gx: 'ShadowTuner', Kx: 'GroundPlane',
  // ---- scene (39035-39148)
  qx: 'WorldTrees', Jx: 'Scene',
};
