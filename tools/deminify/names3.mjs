// Rename map part 3: scenario, Jev client, UI (bundle lines 39149 - 53448)
export default {
  // ---- peak-season plan (39149-39478)
  Yx: 'BOXES_PER_HOUR', Xx: 'CAPACITY_NODES', Zx: 'PEAK_EVENTS', Qx: 'PEAK_LEVERS', $x: 'evalPeakPlan', eS: 'peakDemand',
  tS: 'parsePeakText',
  // ---- Jev API client (39479-40012)
  nS: 'JEV_STATS', rS: 'JEV_ON_KEY', iS: 'JEV_KEY_KEY', aS: 'JEV_SRC_KEY', oS: 'lsGet', sS: 'lsSet', cS: 'jevState',
  lS: 'probeJevServer', uS: 'setJevOn', dS: 'initJev', fS: 'turnJevOn', pS: 'turnJevOff', mS: 'saveJevKey', hS: 'clearJevKey',
  gS: 'jevPost', _S: 'memoCache', vS: 'fetchMemos', yS: 'resolveMemos', bS: 'resolveMemo', xS: 'reportQueue',
  SS: 'reportTimer', CS: 'isUrgentReport', wS: 'reportWeight', TS: 'queueReport', ES: 'flushReports', DS: 'manifestQueue',
  OS: 'manifestTimer', kS: 'manifestCache', AS: 'queueManifest', jS: 'flushManifests', MS: 'addressQueue', NS: 'addressTimer',
  PS: 'addressCache', FS: 'queueAddress', IS: 'flushAddresses', LS: 'airManifestQueue', RS: 'airManifestTimer',
  zS: 'queueAirManifest', BS: 'flushAirManifests', VS: 'readIncident', HS: 'inquiryQueue', US: 'inquiryTimer',
  WS: 'queueInquiry', GS: 'flushInquiries', KS: 'returnQueue', qS: 'returnTimer', JS: 'queueReturn', YS: 'flushReturns',
  XS: 'readColdAlert', ZS: 'hsQueue', QS: 'hsTimer', $S: 'hsCache', eC: 'queueHs', tC: 'flushHs', nC: 'addrFixQueue',
  rC: 'addrFixTimer', iC: 'queueAddrFix', aC: 'flushAddrFixes', oC: 'readNotice', sC: 'qcQueue', cC: 'qcTimer', lC: 'queueQc',
  uC: 'flushQc', dC: 'driverQueue', fC: 'driverTimer', pC: 'queueDriverMsg', mC: 'flushDriverMsgs', hC: 'readVesselNotice',
  gC: 'detachJev', _C: 'attachJev',
  // ---- UI primitives (40013-40135)
  vC: 'TONE_BADGE', yC: 'TONE_BG', bC: 'TONE_BAR', xC: 'Badge', SC: 'Dot', CC: 'Bar', $: 'Row', wC: 'Chip', TC: 'SectionTitle',
  EC: 'approvalHighlight', DC: 'approvalListeners', OC: 'setApprovalHighlight', kC: 'ApprovalCard', AC: 'ApprovalsButton',
  // ---- approvals panel (40136-40265)
  jC: 'ApprovalsPanel',
  // ---- Jev assistant (40266-40612)
  MC: 'INTENT_LABELS', NC: 'MINUTE_PRESETS', PC: 'TOPIC_LABELS', FC: 'KIND_LABELS', IC: 'STATE_LABELS', LC: 'SORT_LABELS',
  RC: 'FORK_FILTER_LABELS', zC: 'SPEED_PRESETS', BC: 'BATTERY_LOW', VC: 'LATE_RATIO', HC: 'cargoKg', UC: 'matchesState',
  WC: 'askJev',
  // ---- icons (40613-41516)
  GC: 'NuriLogo', KC: 'CarrierLogo', qC: 'Avatar', JC: 'ItemIcon', YC: 'EntityIcon', XC: 'SEASON_ICONS', ZC: 'TIME_ICONS',
  QC: 'WEATHER_ICONS',
  // ---- header controls (41517-41759)
  $C: 'EnvPicker', ew: 'EnvMenu', tw: 'LangToggle', nw: 'JevSwitch',
  // ---- Jev panel (41760-42062)
  rw: 'JevPanel',
  // ---- customer service UI (42063-42973)
  iw: 'PARCEL_STAGES', aw: 'inquiryContext', ow: 'TownMiniMap', sw: 'shortName', cw: 'nameHash', lw: 'ProofPhoto',
  uw: 'InquiryDetail', dw: 'INQUIRY_BADGES', fw: 'InquiriesTab', pw: 'DISPOSITION_BADGES', mw: 'APT_PREFIX_RE',
  hw: 'ReturnStageDots', gw: 'ReturnCard', _w: 'ReturnsTab',
  // ---- fleet UI (42974-43188)
  vw: 'fmtDriveTime', yw: 'FleetTab', bw: 'fmtHoursMin',
  // ---- cold chain UI (43189-43655)
  xw: 'TempChart', Sw: 'ReeferCard', Cw: 'ColdChainTab',
  // ---- customs UI (43656-44022)
  ww: 'fmtWon', Tw: 'DeclarationCard', Ew: 'CustomsTab',
  // ---- address UI (44023-44217)
  Dw: 'ADDR_RESULT_BADGES', Ow: 'APT_PREFIX_RE2', kw: 'AddressCard', Aw: 'AddressTab',
  // ---- peak UI (44218-44551)
  jw: 'PEAK_BRIEF', Mw: 'PEAK_NODE_KEYS', Nw: 'fmtPct', Pw: 'PeakTab',
  // ---- zones UI (44552-44870)
  Fw: 'ZONE_COLORS', Iw: 'ZONE_LABELS', Lw: 'stopShortLabel', Rw: 'ZonePlanCard', zw: 'ZonesTab',
  // ---- carbon / solar UI (44871-45481)
  Bw: 'fmtWeight', Vw: 'MODE_ICONS', Hw: 'StackedBar', Uw: 'WEATHER_SHORT', Ww: 'SolarCard', Gw: 'CarbonTab',
  // ---- promises UI (45482-45879)
  Kw: 'PromisesTab',
  // ---- center panel (45880-46140)
  qw: 'CENTER_TABS', Jw: 'BriefButton', Yw: 'CenterPanel',
  // ---- search (46141-46658)
  Xw: 'StatTile', Zw: 'ByBadge', Qw: 'searchEntities', $w: 'SearchResults', eT: 'SearchBox',
  // ---- header (46659-47200)
  tT: 'SitePicker', nT: 'SpeedControl', rT: 'REPORT_CATEGORIES', iT: 'REPORT_PRIORITIES', aT: 'ReportRow',
  oT: 'IMPACT_LABELS', sT: 'INCIDENT_STATES', cT: 'IncidentRow', lT: 'ReportsMenu', uT: 'Header',
  // ---- KPI panel (47201-47636)
  dT: 'incidentKpi', fT: 'KpiCard', pT: 'siteKpis', mT: 'KpiPanel',
  // ---- toolbar / toast (47637-47833)
  hT: 'Toolbar', gT: 'Toast',
  // ---- inspector primitives (47834-47997)
  _T: 'InspectorHead', vT: 'InspectorNote', yT: 'Meter', bT: 'KeyValueRows', xT: 'ForkliftSummary',
  // ---- inspector cards (47998-51570)
  ST: 'SiteCard', CT: 'VEHICLE_TABS', wT: 'VehicleCard', TT: 'MovedStops', ET: 'GateLogRows', DT: 'RailCard',
  OT: 'PromiseRow', kT: 'TripLog', AT: 'LOAD_COLORS', jT: 'CARGO_LEN', MT: 'LoadDiagram', NT: 'AXLE_SPECS', PT: 'AXLE_W',
  FT: 'AXLE_H', IT: 'AxleLoads', LT: 'DriverHours', RT: 'DropPlanChips', zT: 'VanDelivery', BT: 'ForkliftCard',
  VT: 'MoverCard', HT: 'RobotCard', UT: 'EquipCard', WT: 'PalletCard', GT: 'ChargerCard', KT: 'DockCard', qT: 'SORTER_STATES',
  JT: 'SorterCard', YT: 'AIRLINES', XT: 'AirportCard', ZT: 'AircraftCard', QT: 'SorterOrCraneCard', $T: 'PortEquipCard',
  eE: 'StoryCard', tE: 'ReturnStoryCard', nE: 'JourneyCard', rE: 'FleetOverviewCard', iE: 'Inspector',
  // ---- dock schedule / network panel (51623-51969)
  aE: 'DOCK_SLOT', oE: 'DOCK_TONES', sE: 'DOCK_LABELS', cE: 'DockSchedule', lE: 'NET_SITES', uE: 'fmtMin', dE: 'NetworkPanel',
  // ---- tracking panel (51970-52799)
  fE: 'MiniStat', pE: 'ROAD_STEP_ICONS', mE: 'SEA_STEP_ICONS', hE: 'AIR_STEP_ICONS', gE: 'RETURN_STEP_ICONS',
  _E: 'LEG_ICONS', vE: 'linehaulSummary', yE: 'StepTimeline', bE: 'STORY_STEP_SECS', xE: 'storyToastSeen',
  SE: 'storyStepStates', CE: 'StoryTracking', wE: 'JourneyTracking', TE: 'ReturnTracking', EE: 'VehicleTracking',
  DE: 'TrackingPanel',
  // ---- ops panel (52800-53235)
  OE: 'OpsItem', kE: 'OpsPanel',
  // ---- timeline (53236-53400)
  AE: 'TIMELINE_TONES', jE: 'Timeline',
  // ---- app (53401-53448)
  ME: 'App',
};
