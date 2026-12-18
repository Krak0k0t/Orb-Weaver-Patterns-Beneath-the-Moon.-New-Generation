# Audit Tracker — Continuous Autonomous Development (18 Passes)

### [Волна 1 | Проход 1/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/uiMath.ts`, `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Устранены покадровые GC-аллокации в горячих солверах цикла `requestAnimationFrame` (`computeWowCameraAndMovementStep`, `computeFearState`, `stepWaspAI`, `computeSilkBridgeHeight`, `computeSailGlideStep`, `projectToRadarCoords`, `stepHitstopTimeScale`). Все перечисленные функции расширены опциональным параметром `out` для записи в предвыделенные структуры в `engine.ts` без создания временных объектов каждый кадр, что снижает нагрузку на сборщик мусора и убирает микрофризы.
- **Проверка инвариантов:** Разделение React (`App.tsx`) и Three.js, схемы управления (Touch, Mouse, Keyboard, Gamepad), сюжет/лор и аудио полностью сохранены. Тесты (`npx --yes tsx --test src/game/rules.test.ts src/game/terrain.test.ts`: 53/53), `tsc --noEmit` и `compile_applet` пройдены чисто.

### [Волна 1 | Проход 2/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:**
  1. Устранены покадровые аллокации `new Set(...)`, временных массивов `[]`, строковых преобразований `.toFixed(3)` и обёрточных объектов в квестовых/статусных солверах `stepMoonBuds`, `stepRootCacheQuest`, `stepMothMemoryQuest`, `stepAcousticTrial`, `stepSilkEcho` и `stepWebDewRegeneration` (добавлены отложенная инициализация коллекций, возврат неизменённого `current` при простое и поддержка переиспользуемых `out`-структур в `engine.ts`).
  2. Оптимизирован рендер плоского отражения пруда `renderPondPlanarReflection()`: во время прохода 256×256 временно отключается перестроение теневой карты (`shadowMap.autoUpdate = false`) и скрываются мелкие системы частиц/декора (`cloverInstances`, `fallenLeafInstances`, `mistInstances`, `windStreaksInst`, `targetSporesInst`, `motesMesh`), что существенно снижает нагрузку на вершинный/фрагментный конвейер без потери отражений луны, деревьев, моста и светлячков.
- **Проверка инвариантов:** Сохранена вся логика квестов, лора, управления и рендера воды; добавлен юнит-тест на идентичность `current` и переиспользование `out`. Пройдены `tsx --test` (54/54), `tsc --noEmit` и `compile_applet`.

### [Волна 1 | Проход 3/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/rendererPool.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:**
  1. Улучшена очистка GPU-памяти (`dispose()`): добавлен метод `WaspRig.dispose()` с обходом геометрий/материалов/InstancedMesh; в `ForestWorldHandle.dispose()` добавлена очистка `uspokh.dispose()` и всех 16 мировых `InstancedMesh` (освобождение GPU-буферов `instanceMatrix`/`instanceColor`); в `disposeSharedThreeRenderer()` добавлен вызов `ctx.wasp.dispose?.()` и освобождение `ctx.moonKeyLight.shadow.map`.
  2. Выделен общий метод `clearDynamicWebMeshes()` в `engine.ts` (используется в `restoreBattleSnapshot`, `resetWorldState`, `detachForPool`) с корректным вызовом `.dispose()` для каждого `InstancedMesh` замкнутой паутины.
  3. Добавлено дистанционное отсечение замкнутых паутин: паутины дальше `44 м` от камеры скрываются (`visible = false`), а дальше `34 м` пропускается покадровый расчёт мерцания материала, снижая число draw calls и нагрузку на CPU.
- **Проверка инвариантов:** Все модели, шейдеры, биомеханика, управление, сюжет и аудио не затронуты. Пройдены `tsx --test` (54/54), `tsc --noEmit` и `compile_applet`.

### [Волна 1 | Проход 4/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/clothPhysics.ts`, `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:**
  1. Доработана Verlet-симуляция ткани (`SilkClothSim`): добавлен параметр аэродинамического импульса `airBurst` при рывке/спринте и половинная частота пересчёта вертексных нормалей в состоянии покоя (без потери плавности при движении/ветре/парении); в `engine.ts` входные структуры `_sailClothInput` и `_mantleClothInput` вынесены из цикла `requestAnimationFrame`.
  2. Добавлена чистая функция `computeDynamicCameraFov` и плавное дыхание угла обзора камеры при рывке (+3.2°), парении на парусе (+2.4°) и спринте (+1.6°) с пороговым вызовом `updateProjectionMatrix()` и полной блокировкой при `reducedEffects`.
  3. Добавлен деликатный пружинистый микро-отклик нитей при ходьбе по подвесным шёлковым мостам (`bridgeBounce`) без изменения физических коллайдеров и хитбоксов.
- **Проверка инвариантов:** Хитбоксы, коллизии, управление, сюжет, аудио и визуал полностью сохранены. Пройдены `tsx --test` (55/55), `tsc --noEmit` и `compile_applet`.

### [Волна 1 | Проход 5/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит кода первой волны: объединён расчёт `clothAirBurst` для паруса и мантии в `animatePavutin()`, а в `pushHud()` все форматирования чисел `Number(x.toFixed(...))` заменены прямым округлением (`Math.round(...) / scale`), устранив лишние строковые аллокации без упрощения моделей, шейдеров, Verlet-физики и биомеханики.
- **Проверка инвариантов:** Все визуальные фичи, физика тканей, управление, сюжет и аудио полностью сохранены. Пройдены `tsx --test` (55/55), `tsc --noEmit` и `compile_applet`.

### [Волна 1 | Проход 6/18 | Инструкция: 3D.txt]
- **Измененные файлы:** `/object_catalog.md`, `src/game/textures.ts`, `src/game/models.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:**
  1. Сформирован полный реестр уникальных 3D-объектов сцены `/object_catalog.md` (4 уровня приоритета, 21 группа сущностей).
  2. Перестроена модель **Шёлкового Эха Паутина (`createSilkEchoModel`)**: скульптурный головогрудь/брюшко, стебелёк, 4 прядильных бородавки, изогнутые хелицеры/педипальпы (`CatmullRomCurve3` + конусные `TubeGeometry`), 8 трёхсуставных арочных лап с дыхательной анимацией (`legHips`), 112 инстансов спектральных щетинок (`InstancedMesh`), парящий скошенный полумесяц, две встречные орбитальные спирали, резная мандала и голографический GLSL-шейдер; настроен глубокий сапфировый контраст против засвета блумом, добавлена полная очистка GPU-ресурсов.
  3. Перестроен босс Акта II **Косилка «Косой-Отрок» (`mowerRig`)**: добавлены процедурные карты кованого металла (`mowerMetalMap`/`Normal`/`Roughness`), кованый корпус со скосами (`ExtrudeGeometry`), ребристый латунный котёл (`LatheGeometry`) и 52 заклёпки (`InstancedMesh`), двойные выхлопные трубы и поручни с поперечиной, решётчатый циклопический фонарь с шейдером Френеля, 4 колеса с грунтозацепами и латунными спицами, плетёная корзина с 14 планками (`InstancedMesh`), серповидная коса с 15 зубцами (`InstancedMesh`) и вибрация двигателя / крен при застревании в канаве; добавлена регистрация новых `InstancedMesh` в `disposableInstancedMeshes`.
- **Проверка инвариантов:** Пройдены `tsx --test` (55/55), `tsc --noEmit`, `compile_applet`, а также визуальная проверка крупным планом в браузере через `playwright-cli` (`pass6-silk-echo-v5.png` и `pass6-mower-open.png`, ошибок в консоли 0). Audio, хитбоксы и геймплейная логика не затронуты.

### [Волна 2 | Проход 7/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Устранены покадровые GC-аллокации (`new Set`, временные массивы/объекты, `.toFixed()`-конверсии и спреды состояния) в солверах квеста Хранителей и актов II–IV (`stepGuardianResonanceQuest`, `stepRainAndWetness`, `stepMowerBoss`, `stepQueenSleepNoise`, `stepStormSkyHazard`, `findVerzilTrampledPatternIds`, а также в `stepCampaignActs()`). Добавлена поддержка переиспользуемых `out`-структур и буферов (`_guardQuestOut`, `_mowerBossOut`, `_queenNoiseOut`, `_stormHazardOut`, `_verzilTrampledIdsScratch`).
- **Проверка инвариантов:** Логика боссов, урона, квестов и аудио полностью сохранена. Добавлен юнит-тест на повторное использование `out`-структур; пройдены `tsx --test` (56/56), `tsc --noEmit` и `compile_applet`.

### [Волна 2 | Проход 8/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Добавлено дистанционное отсечение и половинное троттлинг-обновление (`vfxFrameParity`) в `animateRealmVistas()`, `updateMotes()` и `updateWindStreaks()`: отсечены анимации дальних кристаллов Акта II (`> 28 м`), Зерёшек и взмахов крыльев стрижей Акта IV (`> 28–30 м`), артикуляция далёких NPC (`livingUspokhRig`, `araneaRig`, `queenRig` с 2-этапным порогом), прекращена повторная запись застрявшей косилки; дальние светлячки (`> 26 м`) и штрихи штилевого ветра обновляются через кадр с `2×dt`, снижая CPU/GPU-нагрузку на матричные буферы вдвое.
- **Проверка инвариантов:** Плавность анимаций в зоне видимости камеры, боевые механики, управление, сюжет и аудио не затронуты. Пройдены `tsx --test` (56/56), `tsc --noEmit` и `compile_applet`.

### [Волна 2 | Проход 9/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/terrainChunks.ts`, `src/game/models.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён глубокий аудит жизненного цикла GPU-ресурсов и `dispose()`:
  1. В `ChunkTerrainManager.dispose()` (`terrainChunks.ts`) добавлено освобождение GPU-буферов всех 6 мировых `InstancedMesh` (`pineTrunksInst`, `birchTrunksInst`, `treeCrownsInst`, `rocksInst`, `stumpsInst`, `grassInst`).
  2. В `createPavutinModel()` (`models.ts`) все ~18 создаваемых на экземпляр материалов (хитин, глаза, мембраны, шёлк, парус, мантия, теневой диск, амулеты Успоха и Аранеи) собраны в `perRigMats` и корректно освобождаются в `PavutinRig.dispose()`.
  3. В `createForestWorld()` добавлен хелпер `trackInst()` для всех ранее неучтённых 20+ `InstancedMesh` (грибы, мхи, лишайники, кора берёз, стебли крапивы, стартовые паутины, камни пути, ивы, восковые колонны крепости), а в `ForestWorldHandle.dispose()` добавлены вызовы `livingUspokhRig.dispose?.()` и `araneaRig.dispose?.()`.
  4. В `OrbWeaverEngine.detachForPool()` (`engine.ts`) добавлен вызов `.dispose()` для `targetSporesInst` и `motesMesh`.
- **Проверка инвариантов:** Визуал, биомеханика, общие кэши геометрий, управление, сюжет и аудио полностью сохранены. Пройдены `tsx --test` (56/56), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 2 | Проход 10/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Добавлена тактильная микро-симуляция аэродинамического следа и гидроглиссирования:
  1. В `rules.ts` реализован чистый солвер `computeNearMissAirWake()` без покадровых аллокаций: при близком пролёте пикирующей/выслеживающей осы (`< 4.2 м`), проезде Косилки (`< 4.8 м`) или шаге Верзилы (`< 4.4 м`) вычисляется плавный поток `clothWake` для паруса/мантии Паутина и деликатный порог дрожи камеры `cameraTraumaFloor` (`<= 0.16`), полностью отключаемый при `reducedEffects`.
  2. В `engine.ts` (`animatePavutin`, `update`) сигнал `nearMissAirWake` соединён с `SilkClothSim` (`clothAirBurst`), а при быстром спринте или рывке по поверхности пруда интервал водной ряби учащён до `0.13 с` с усиленным всплеском брызг (`burstMotes`), соблюдая `reducedEffects`.
- **Проверка инвариантов:** Хитбоксы, урон, физика коллайдеров, управление и аудио не изменены. Добавлен юнит-тест `Pass 10 computeNearMissAirWake`; пройдены `tsx --test` (57/57), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 2 | Проход 11/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит и упрощение кода второй волны:
  1. В `restoreBattleSnapshot()` добавлен явный сброс `nearMissAirWake = 0` для чистого восстановления состояния без остаточного аэродинамического импульса.
  2. Повторяющаяся артикуляция речи, моргания и педипальп для `livingUspokhRig` и `araneaRig` в `animateRealmVistas()` объединена в единый чистый хелпер `animateTalkingSpiderRig()`, устранив ~36 строк дублирования при полном сохранении индивидуальных ритмов и взгляда Успоха.
  3. Проверены все ресурсы, трекнутые в `models.ts` и `terrainChunks.ts` — дублирования и утечек не осталось, `Asset Immunity` соблюдён.
- **Проверка инвариантов:** Биомеханика, Verlet-ткани, боссы, управление, сюжет и аудио полностью сохранены. Пройдены `tsx --test` (57/57), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 2 | Проход 12/18 | Инструкция: 3D.txt]
- **Измененные файлы:** `/object_catalog.md`, `src/game/models.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:**
  1. Перестроены **Двуногие Верзилы (`verzilGiants`)**: профилированные подошвы сапог с протектором (`ExtrudeGeometry`), кожаные голенища со складками и ремнями (`LatheGeometry`), латунные гвозди и клёпки (`InstancedMesh`), рваный складчатый плащ с пелериной, портупеей и широкополой шляпой, скульптурные кисти рук, кованый восьмигранный фонарь-клетка с дужкой (`CatmullRomCurve3`), янтарным стеклом и пламенем с шейдером Френеля, а также инерционный крен корпуса и маятниковое покачивание фонаря.
  2. Перестроена **Королева ос Хряп-Хряповна (`queenRig`)**: скульптурный панцирь груди (`waspScaleMap`/`Normal`) с `168` инстансами золотистого ворса (`InstancedMesh`), 5-зубцовая корона, коленчатые усики с члениками и зазубренные мандибулы (`CatmullRomCurve3`), фасеточные глаза (`compoundEyeNormal`), 6-сегментные профилированные тергиты брюшка (`LatheGeometry`) с дыхательными бляшками и изогнутым жалом (`stingerPivot`), жилкованные крылья, трёхсуставные лапки и шестигранный сотовый полог `waxVeil` с `18` экструдированными ячейками (`InstancedMesh`). Все новые геометрии, материалы и инстансы зарегистрированы в `trackGeo`/`trackMat`/`trackInst`.
- **Проверка инвариантов:** Пройдены `tsx --test` (57/57), `tsc --noEmit` (`lint_applet`), `compile_applet`, а также визуальная проверка в браузере через `playwright-cli` (`pass12-verzil.png`, `pass12-verzil-full.png`, `pass12-queen-clear.png`, ошибок в консоли 0). Audio, хитбоксы и логика квестов не затронуты.

### [Волна 3 | Проход 13/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/terrainChunks.ts`
- **Суть правок и ожидаемый эффект:** Оптимизирован покадровый горячий путь стриминга чанков `ChunkTerrainManager.update()`:
  1. Добавлены кэшированные поля `poolCount` и `allDesiredMounted`: в установившихся кадрах без пересечения границы чанка и при полном пуле активных слотов полностью пропускаются вызов `getActiveChunkCoordsSorted()` (`.sort()`) и 25 строковых аллокаций `chunkCoordKey()`.
  2. Добавлен ранний выход при нулевой плотности травы (`fortress`, `sky`) со сбросом `totalGrassCandidates = 0`, `grassInst.count = 0` и `visible = false`, а также сохранение пользовательского флага `grassSettingVisible` для автоматического восстановления видимости травы при обратном переходе в `hollow` / `fields` / `thicket`.
  3. В `rebuildActivePropInstances()` добавлено управление `.visible = count > 0` для всех инстансов (`pineTrunksInst`, `birchTrunksInst`, `treeCrownsInst`, `rocksInst`, `stumpsInst`), исключая пустые draw calls в `fortress`.
- **Проверка инвариантов:** Стриминг чанков, коллайдеры препятствий, графика, переключение актов и аудио не затронуты. Пройдены `tsx --test` (57/57), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 3 | Проход 14/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Устранены аллокации памяти и лишние вычисления в горячем цикле HUD/радара (`pushHud()`):
  1. В `rules.ts` функции `getUnlockedPatterns()` и `computeRecommendedPatterns()` возвращают предвыделенные неизменяемые кортежи (`UNLOCKED_*`, `REC_*`, `REC_CH1_BY_MASK`) вместо создания новых массивов на каждом обновлении HUD; `computeCh3StepState()` заменила выделение `new Set<string>()` на три скалярных флага.
  2. В `engine.ts` (`pushHud`) 25-сегментная строковая склейка `loreCacheKey` и `.join(',')` заменены на битовую маску и упакованные целые поля (`lastLoreChapter`, `lastLoreFlags`, `lastLorePackedA/B`), полностью убрав строковые аллокации при неизменном прогрессе.
  3. Проверки дистанции радара (`anc`, `nettleZones`, `patterns`, `echoState`, `flies`, `MOON_BUD_SPOTS`, `ROOT_CACHE_SPOTS`) переведены с `Math.hypot` на сравнение квадратов расстояний, добавлены статические таблицы ID (`NETTLE_RADAR_IDS`, `ZERESH_RADAR_IDS`), а `formatInputCode()` для баннера перенесён внутрь активной ветки.
- **Проверка инвариантов:** HUD, радар, квестовый трекер, разделение React (`App.tsx`) / Three.js и аудио не нарушены. Пройдены `tsx --test` (57/57), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 3 | Проход 15/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/clothPhysics.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Оптимизированы симуляция Verlet-ткани (`SilkClothSim`) и покадровая биомеханика Паутина (`animatePavutin`):
  1. В `clothPhysics.ts` ограничения дистанции переведены из массива объектов `ClothConstraint[]` в плоские типизированные буферы (`Int32Array`/`Float32Array`/`Uint8Array`: `cA`, `cB`, `cPinMode`, `cRestLen`, `cStiff`), с фильтрацией заведомо закреплённых пар на этапе инициализации и локальными ссылками на массивы во внутреннем цикле итераций.
  2. В `engine.ts` (`animatePavutin`) добавлено кэширование замеров высоты земли (`lastGroundSampleX/Z/Realm`) и уклона рельефа (`lastSlopeX/Z/Yaw/Realm`) — на титульном экране и при остановке героя `computeTerrainSlopeAngles()` и `surfaceHeightAt()` больше не пересчитываются каждый кадр.
  3. Убрана покадровая аллокация объекта для `computeSetaeVibrationAmp` (заменена на переиспользуемую структуру `_setaeInput`), а цикл лап `for (const leg of ...)` переведён на индексный проход.
- **Проверка инвариантов:** Verlet-физика паруса и мантии, 8-лапая кинематика, плавание, прыжки и аудио полностью сохранены. Пройдены `tsx --test` (57/57), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 3 | Проход 16/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/models.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Добавлена тактильная атмосферная модуляция освещения, грозовых вспышек и лунного сияния росы без покадровых аллокаций:
  1. В `rules.ts` реализован чистый солвер `computeEnvironmentLightEnvelope()`, рассчитывающий двухпиковую вспышку молнии Акта IV (`moonKeyBoost` с мягким ограничением при `reducedEffects`), отблеск капель росы на якорях (`dewShimmerBoost`) и модулируемую ветром прозрачность лунных лучей (`beamOpacity`).
  2. В `models.ts` экспонирован материал `anchorDewMat` в `WorldResources`, а в `engine.ts` (`tick`, `stormFlashTimer`) к солверу подключены `moonKeyLight`, `anchorDewMat` и `moonBeamMat` с корректным сбросом таймера в `resetPlayState` и `restoreBattleSnapshot`.
  3. В `rules.test.ts` добавлен юнит-тест `Pass 16 computeEnvironmentLightEnvelope`.
- **Проверка инвариантов:** Аудио-движок, коллайдеры, хитбоксы, управление и сценарий не затронуты. Пройдены `tsx --test` (58/58), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 3 | Проход 17/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`, `src/game/terrainChunks.ts`
- **Суть правок и ожидаемый эффект:** Проведён финальный инженерный аудит и дедупликация изменений третьей волны:
  1. В `engine.ts` дублирующиеся сбросы временных кэшей UI, лора, вспышки молнии и замеров рельефа в `restoreBattleSnapshot()` и `resetPlayState()` объединены в единый чистый метод `resetTransientUiAndSampleCaches()`, обеспечив их полное совпадение.
  2. В `terrainChunks.ts` уточнено условие скрытия `grassInst` при нулевой плотности травы (`|| this.grassInst.visible`), гарантируя мгновенное отключение пустого draw-call уже на первом входе в `fortress` или `sky`.
  3. Проверены все затронутые модули на утечки памяти и соблюдение `Asset Immunity` — все скульптурные ассеты, шейдеры и аудио сохранены в полном объёме.
- **Проверка инвариантов:** Все 3D-ассеты, Verlet-ткани, стриминг чанков, управление, сюжет и аудио полностью сохранены. Пройдены `tsx --test` (58/58), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Волна 3 | Проход 18/18 | Инструкция: 3D.txt + пользовательские доработки]
- **Измененные файлы:** `/object_catalog.md`, `/SPIDER_MODEL_GUIDE.md`, `src/game/models.ts`, `src/game/engine.ts`, `src/game/rendererPool.ts`, `src/game/uiMath.ts`, `src/game/types.ts`, `src/game/settings.ts`, `src/game/i18n.ts`, `src/App.tsx`, `src/components/HUD.tsx`, `src/components/GameHUD.tsx`, `src/components/MobileHUD.tsx`, `src/components/QuestTracker.tsx`, `src/components/DesktopControls.tsx`, `src/components/TitleOverlay.tsx`, `src/components/SettingsModal.tsx`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:**
  1. **3D-доводка Акта IV и Героя (`object_catalog.md`):** перестроены `shadowCoreMesh` (ядро, два `LatheGeometry` гиро-обруча, 6 конусных филаментов, 32 осколка `InstancedMesh`, гало короны) и `lunarTearRing` (гофрированный тор, плетёные спирали `CatmullRomCurve3`, кольцо лунной печати и 18 сигилов `InstancedMesh`), завершена доводка скульптурных цимбиум-педипальп и турели прядильных бородавок Паутина.
  2. **Переключатель Guide Mode (ON/OFF):** добавлена сохраняемая настройка `guideMode` (по умолчанию `true`) и кнопки переключения прямо в HUD (`hud-guide-toggle` на десктопе и мобильном) и настройках (`toggle-guide-mode`), скрывающие обучающие оверлеи, 3D-подсказки мира, детальные подсказки квеста, компас и панель горячих клавиш на титульном экране при выключении.
  3. **Плавный зум колёсиком мыши:** добавлена функция `computeWheelZoomDistance()` в `[1.25, 11.5]` с перехватом событий `wheel` мимо прокручиваемых модальных окон/журнала, снижена плоскость отсечения камеры (`near = 0.07`) и добавлена адаптивная фокусировка на теле Паутина при макро-приближении (`dist < 3.4`), не меняющая классическую дистанцию боя/исследования.
  4. **Документация для другого ИИ:** создано подробное русскоязычное руководство и готовый мета-промпт `/SPIDER_MODEL_GUIDE.md` для процедурного моделирования паука на Three.js.
- **Проверка инвариантов:** Аудио-движок, коллайдеры, хитбоксы и сюжетная логика не нарушены. Пройдены `tsx --test` (60/60), `tsc --noEmit` (`lint_applet`), `compile_applet`, а также визуальная проверка в Chromium через `playwright-cli` (`verify_pass18_act4.png`, `verify_pass18_pavutin_zoom_v2.png` при `camDist = 1.26`, `verify_guide_off.png`, ошибок в консоли 0).

---

## Цикл 2 (`Super [0.1.17]` + `3D.txt`)

### [Цикл 2 | Волна 1 | Проход 1/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/textures.ts`
- **Суть правок и ожидаемый эффект:** Оптимизирована загрузка и генерация процедурных карт нормалей: добавлен переиспользуемый пул буферов `scratchHeightPool` (`getScratchHeightBuffer`) в `buildNormalFromCanvas()` с очисткой в конце `createProceduralTextures()`, что устраняет повторные аллокации крупных `Float32Array` на старте; также добавлены промежуточные отметки прогресса загрузки (`0.5` и `0.66`) для плавного безрывкового заполнения шкалы загрузки.
- **Проверка инвариантов:** Все текстуры, материалы, шейдеры, модели, геймплей и аудио полностью сохранены. Пройдены `tsx --test` (60/60), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 1 | Проход 2/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/terrain.ts`, `src/game/terrainChunks.ts`
- **Суть правок и ожидаемый эффект:** Оптимизирована генерация и инстансирование процедурных чанков:
  1. В `terrain.ts` предвычислены таблицы `PREPARED_FLATTEN_PADS_BY_REALM` (`flatRadiusSq`, `blendRadiusSq`, `invBlendSpan`), что убирает `Math.sqrt` внутри плоских зон квестов и позволяет полностью пропускать вычисления `fbm2D` и `valueNoise2D` на плоских площадках (включая залы Крепости и Небесного Полога).
  2. В `terrainChunks.ts` RGB-цвета деревьев/травы и `cosRotY`/`sinRotY` травы предвычисляются один раз при генерации чанка вместо тысяч конверсий `Color.setHSL()` и `Euler -> Quaternion` в `rebuildGrassInstances()` и `rebuildActivePropInstances()`, а матрица травы записывается напрямую в `Matrix4.elements`.
- **Проверка инвариантов:** Форма рельефа, коллайдеры, цвета биомов, стриминг чанков и аудио не затронуты. Пройдены `tsx --test` (60/60), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 1 | Проход 3/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Устранены покадровые аллокации в игровом и камерном циклах (`engine.ts`):
  1. В `updateGameplayCamera()` и `stepSimulation()` вынесены переиспользуемые структуры `_camBounds`, `_dynFovInput` и `_ch2CompleteInput` для `resolveObstacleCollisions()`, `computeDynamicCameraFov()` и `shouldTriggerCh2Completion()`.
  2. В `stepFlies()`, `stepCampaignActs()` и `animateUspokh()` циклы `for..of` переведены на индексный проход без аллокации итераторов, а проверки дистанции до зеркального пруда, листьев-укрытий и ловушек переведены на сравнение квадратов расстояний без лишних вызовов `Math.hypot`.
- **Проверка инвариантов:** Управление (Touch/Mouse/Keyboard/Gamepad), хитбоксы, AI, квесты, разделение React/Three.js и аудио не затронуты. Пройдены `tsx --test` (60/60), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 1 | Проход 4/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Усилена живая биомеханика вторичного движения и отклик Verlet-тканей (`[0.1.17]`):
  1. В `computeSpiderBiomechanics()` (`rules.ts`) добавлены каналы `abdomenYawLag` и `abdomenRollLag` (без покадровых аллокаций), вычисляющие инерционное отставание и крен тяжёлого брюшка при резких поворотах, спринте и парении.
  2. В `engine.ts` (`animatePavutin`) эти сигналы плавно демпфируются (`smoothedAbdomenYawLag` / `smoothedAbdomenRollLag`) на брюшке и противофазно на турели прядильных бородавок (`spinneretGroup`), а в `clothAirBurst` для паруса и мантии добавлены аэродинамические импульсы от сжатия при приземлении и взмахов нити при парировании (`fencingTimer`).
- **Проверка инвариантов:** Управление, коллайдеры, хитбоксы, сюжет и аудио полностью сохранены; добавлен юнит-тест `Cycle 2 Pass 4` в `rules.test.ts`. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.
### [Цикл 2 | Волна 1 | Проход 5/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/terrain.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит первой волны:
  1. В `terrain.ts` (`terrainVertexColor`) вызовы `Math.hypot` заменены на раннее отсечение по квадратам расстояний (`pondDistSq < 1.5625` и `ditchDistSq < 23.04`), что сокращает тригонометрические и квадратные вычисления при окраске вершин чанков.
  2. В `engine.ts` (`stepWaspMotion`) предвычислены статические высоты точек патруля и насеста осы (`WASP_PERCH_Y`, `WASP_PATROL_CENTER_CH2_Y`, `WASP_PATROL_CENTER_CH3_Y`), добавлено кэширование `lastWaspWingEmissiveHex` и `lastWaspShadowHex` (с очисткой в `resetTransientUiAndSampleCaches`) для исключения лишнего парсинга `.setHex(...)` каждый кадр, а `Math.hypot` заменён на `Math.sqrt`.
- **Проверка инвариантов:** Asset Immunity, аудио-движок, коллайдеры, хитбоксы и сценарий полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 1 | Проход 6/18 | Инструкция: 3D.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/rendererPool.ts`, `src/game/engine.ts`, `object_catalog.md`
- **Суть правок и ожидаемый эффект:** Художественная переработка верхних незакрытых позиций из `object_catalog.md` (Приоритет 1 #12 и Приоритет 2 #15) с визуальной проверкой в headless Chromium:
  1. **Оса Хряж-Сякая (`createKhryazhSyakayaModel`)**: добавлены скульптурный щиток и проподеум (`LatheGeometry`), переднеспиночный воротничок, мезоплевральные кили, тегулы крыльев (`ExtrudeGeometry`), надглазничные валики, `112` инстансов грудного бархатного ворса и `64` инстанса спинных чешуек (`InstancedMesh`), герметичные тергиты `createIchnTergiteGeo`, непрерывная иерархия суставов лап (`femPivot -> kneePivot -> tarsPivot`) без разрывов, корректный микро-рельеф хитина (`spiderChitinNormal`), симметричное зеркалирование крыльев (`createMirroredRightWingGeo`) с объёмными жилками/птеростигмой и полная очистка через `.dispose()`.
  2. **12 видов мух (`createFlyResourcePool` / `createFlyModel`)**: в общем пуле созданы скульптурные грудь, щиток (`ExtrudeGeometry`), воротничок, брюшные тергиты и талия (`LatheGeometry`), почкообразные глаза, двусторонние криволинейные усики/аристы/лапки, коленчатый хоботок, гальтеры, гранёная капля плакунчика (`tearOrbGeo`), спиральный кокон шёлка, жилки крыльев и `20` грудных щетинок (`InstancedMesh`) на муху с прогревом в `rendererPool.ts` и очисткой пула в `engine.ts` (`detachForPool`).
- **Проверка инвариантов:** Управление, хитбоксы, анимации полёта/преследования, разделение React/Three.js и аудио сохранены; визуальный суд в Chromium (`c2p6-v3-flies-closeup.png`, `c2p6-v4-wasp-closeup.png`, `c2p6-v2-live.png`) подтвердил 0 ошибок консоли и чистые пропорции. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 2 | Проход 7/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Оптимизированы матричные вычисления частиц, проверки дистанций мух и кэширование мировых подсказок:
  1. В `updateMotes()`, `updateWindStreaks()` и `updateRainStreaks()` убраны покадровые вызовы `_dummy.updateMatrix()` / `Quaternion.setFromEuler` / `Matrix4.compose`: матрицы частиц пыльцы (`Float32Array`), предвычисленного базиса ветра (`_windBasisEls`) и дождевых струй (с вынесенными `cosY`/`sinY`) записываются напрямую в `instanceMatrix.array`.
  2. В `stepFlies()` вызовы `distanceTo()` с `Math.sqrt` заменены на `distanceToSquared()` (`3.5344` и `1.8225`).
  3. В `emitWorldPromptIfChanged()` строковый шаблонный ключ `formatKey` заменён на прямое сравнение примитивных полей (`lastPromptKind`, `lastPromptTargetId`, `lastPromptLang`, `lastPromptBindPrimary`, `lastPromptBindSecondary`), сбрасываемых в `resetTransientUiAndSampleCaches()`, что полностью устраняет покадровые строковые аллокации возле якорей и мух.
- **Проверка инвариантов:** Визуальное поведение частиц, дождя, ветра, подсказок мира, управление, физика и аудио полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 2 | Проход 8/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/clothPhysics.ts`
- **Суть правок и ожидаемый эффект:** Оптимизирована Verlet-симуляция ткани (`SilkClothSim`):
  1. В конструкторе предвычислен массив весов свободного края `freeWeight: Float32Array` (градиент от закреплённого воротника `0.45` до кромки `1.20`), что придаёт мантии и парусу Паутина естественную волновую гибкость по длине полотна при сохранении жёсткости крепления.
  2. Из горячего по-вершинного цикла `step()` убран лишний вызов `Math.cos(phase * 1.37)` и `Math.sin(phase * 0.85)`: вторичные гармоники вычисляются алгебраически по формуле двойного угла (`sin2P = 2 * sinP * cosP`), а инвариантные коэффициенты (`gustAmp`, `flutterAmp`, `windForceX/Z`, `restoreK14/18`) вынесены за цикл.
- **Проверка инвариантов:** Все ограничения `maxDisplacement`, сброс `reset()`, `airBurst` и физика паруса/мантии Паутина полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 2 | Проход 9/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/terrainChunks.ts`
- **Суть правок и ожидаемый эффект:** Оптимизированы стриминг и инстансинг процедурных чанков:
  1. В `ChunkTerrainManager.update()` исключены аллокации кортежей `[key, slot]` от `.entries()` и двойное вычисление `chunkCoordKey()` за счёт переиспользуемых массивов `desiredKeysScratch` и `releaseKeysScratch`.
  2. В `rebuildActivePropInstances()` кроны деревьев переведены на предвычисленную таблицу `CROWN_RGB_BY_REALM`, что полностью устраняет повторные конверсии `Color.setHSL()`.
  3. В `rebuildGrassInstances()` матрицы травы и instance-цвета записываются напрямую в `Float32Array` буферы `instanceMatrix.array` и `instanceColor.array` минуя вызовы `setMatrixAt`/`setColorAt`.
- **Проверка инвариантов:** Коллайдеры, цвета биомов, плотность растительности и стриминг чанков не изменены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 2 | Проход 10/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Усилена тактильность рывка/гарпуна и устранены аллокации в обработчиках движения:
  1. В `triggerDash()` убраны временные объекты и вызов `computeWowCameraAndMovementStep()` переведён на переиспользуемые скратч-буферы `_wowTargetPos2D`/`_wowSpiderPos2D`/`_wowTouchVec`/`_wowInput`/`_wowOut`.
  2. Добавлен тактильный отклик (`trauma` импульс при рывке `0.14`, пуске гарпуна `0.16` + растяжении `spiderSquashY = 1.26` + активном `isSprinting` для динамического `FOV` в полёте + ударном приземлении `0.22`, с учётом флага `reducedEffects`).
  3. В `updateGameplayCamera()` добавлено кэширование высоты рельефа под якорем камеры (`lastCamAnchorGroundX/Z/Realm`), убран `Math.hypot` в проверке `term_stov` и добавлен порог выравнивания перед `Quaternion.slerp`.
- **Проверка инвариантов:** Управление (Touch/Mouse/Keyboard/Gamepad), коллайдеры, хитбоксы и сценарий полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 2 | Проход 11/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит второй волны:
  1. Убрано неиспользуемое поле `lastPromptFormatKey`, а оставшиеся в горячих циклах `stepSimulation()`, `stepCampaignActs()`, `stepFlies()`, `animatePavutin()` и `updateHeroRimLight()` вызовы `Math.hypot()`, `.distanceTo()` и `.length()` переведены на сравнение квадратов расстояний и `Math.sqrt()`.
  2. В `updateInteractables()` и `animateFloraAndCaches()` добавлено кэширование `lastTargetSporeHex` и `lastBeaconVisualStates` (с очисткой в `resetTransientUiAndSampleCaches()`), чтобы исключить покадровые `.setHex()` без смены состояния, а матрицы `targetSporesInst` записываются напрямую в `Float32Array` без `_dummy.updateMatrix()`.
- **Проверка инвариантов:** Asset Immunity, Verlet-ткани, управление, сюжет, хитбоксы и аудио полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 2 | Проход 12/18 | Инструкция: 3D.txt]
- **Измененные файлы:** `src/game/models.ts`, `object_catalog.md`
- **Суть правок и ожидаемый эффект:** Художественная переработка верхних незакрытых позиций из `object_catalog.md` (Приоритет 2 #16 и #17) в два раунда визуальной критики и доводки в headless Chromium:
  1. **Ночные стрижи (`swifts`)**: созданы скульптурные обтекаемые фюзеляж и грудка (`LatheGeometry`), вложенная голова с изогнутым клювом и нижнеорбитальным ободком глаз, параметрические серповидные крылья (`createSwiftWingMembraneGeo`) с единой кривой `swiftWingLeadZ/DihedralY` для беззазорной стыковки лонжеронов (`swiftWingSparGeoL/R`), вильчатый хвост со стримерами и `16` спинных + `36` перекрывающихся маховых (`18` на крыло) + `8` хвостовых перьев (`InstancedMesh`) с шейдером Френеля.
  2. **Союзники (`uspokh`, `livingUspokhRig`, `araneaRig`)**: Успоху добавлены 12 изогнутых прядей бороды (`elderBeardGeo`), двужильный шёлковый пояс, лунный янтарный талисман, корона и `28` плоско прилегающих лишайниковых чешуек (`InstancedMesh`); Аранее добавлены изумрудная шёлковая шаль через плечи и грудь с нагрудной брошью (`araneaSashGeo`/`DiademCrestGeo`), золотые восковые рога, венец прядильных бородавок и `24` золотые жемчужины плена (`InstancedMesh`), с полной очисткой в `perRigInstanced`/`dispose()`.
- **Проверка инвариантов:** Управление, хитбоксы, анимации полёта/диалогов и аудио сохранены; финальная проверка в Chromium (`c2p12-v4-allies-final.png`, `c2p12-v4-swifts-final.png`, 0 ошибок консоли) подтвердила отсутствие зазоров и цельный силуэт. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 3 | Проход 13/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Оптимизированы покадровые циклы анимации флоры, коконов мотыльков, ряби пруда и маяков в `engine.ts`:
  1. В `animateFloraAndCaches()` матрицы `moonBudCalyxInst` (чистый Y-поворот и масштаб), `mothCocoonCoreInst` (Y-поворот и масштаб) и RGB-цвета `moonBudGlowInst`/`rootCacheAmberInst`/`mothCocoonCoreInst` записываются напрямую в типизированные буферы `Float32Array` (`instanceMatrix.array` / `instanceColor.array`), минуя вызовы `_dummy.updateMatrix()`, `setMatrixAt()` и `setColorAt()`.
  2. В `updatePondRipples()` исключены вызовы `_dummy.updateMatrix()` и `setMatrixAt()` за счёт прямой записи диагональной матрицы в `instanceMatrix.array` и пропуска вычислений матрицы вне `hollow`.
  3. Добавлено кэширование `lastCh3BeaconsVisible` и `lastLunarTearEmissive` (с очисткой в `resetTransientUiAndSampleCaches()`), чтобы пропускать цикл маяков Акта I за пределами `ch3_great_pattern` и лишнюю запись `emissiveIntensity` Лунного Разрыва.
- **Проверка инвариантов:** Анимации бутонов, тайников, коконов мотыльков, волн на воде и Лунного Разрыва, а также физика, сюжет и аудио полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 3 | Проход 14/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`, `src/game/models.ts`
- **Суть правок и ожидаемый эффект:** Оптимизированы шейдерные ключи, обновления материалов паутины/света и вычисление направляющей шёлковой нити:
  1. В `models.ts` для `starMat.onBeforeCompile` добавлен `customProgramCacheKey = () => 'night_sky_stars_v1'`, исключающий коллизии и повторную компиляцию шейдера мерцающих звёзд.
  2. В `engine.ts` для `webPulseEntries` добавлено кэширование `lastVisible` и `lastDurFactor`, чтобы пропускать лишние записи `.visible`, `.opacity` (изменяется только при смене прочности) и `.emissiveIntensity` на средней дистанции; обновление `pantryLight.intensity` ограничено `hollow`, добавлено кэширование `lastAnchorDewEmissive` и `lastUspokhSilkEmissive` (со сбросом в `resetTransientUiAndSampleCaches()`).
  3. В `updateInteractables()` для `trailingFilamentMesh` убран повторный `Math.sqrt`/`.lerp()` за счёт `subVectors` + `multiplyScalar(1 / dist)` по одному вычислению корня.
- **Проверка инвариантов:** Визуальное свечение паутин, нити за пауком, огни кладовой/пруда, звёзды, физика и аудио не изменены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 3 | Проход 15/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/rules.ts`
- **Суть правок и ожидаемый эффект:** Устранены скрытые аллокации и лишние вызовы `Math.hypot` / `groundHeightAt` в чистых функциях `rules.ts`:
  1. В `detectLocationZone()`, `stepWaspAI()`, `stepMowerBoss()` и `projectToRadarCoords()` проверки радиусов заменены на квадраты расстояний (в `projectToRadarCoords` корень считается только при выходе за границу радара).
  2. В `findVerzilTrampledPatternIds()` сначала выполняется быстрая проверка квадрата расстояния до сапог Верзилы, а `groundHeightAt(..., 'fields')` (с шумом `fbm2D`) вызывается только при фактическом наложении.
  3. В `computeCh3CompassTarget()` цепочки `.filter()`, `.reduce()` и `new Map()` заменены на индексные проходы по якорям без промежуточных аллокаций массивов.
- **Проверка инвариантов:** Все правила квестов, компас Главы 3, детекция зон, AI осы и косилки полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 3 | Проход 16/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Повышена отзывчивость боёвки/действий и очищены оставшиеся вызовы расстояний и джиттер HUD:
  1. В `findNearestAnchor()`, `findNearestGrappleAnchor()`, `tryActSpecialInteract()`, `handleCampaignPatternClosed()`, `tryHarvestNearbyFly()` и цикле близости осы/мух (`stepSimulation`) проверки дистанций переведены на сравнение квадратов (`distanceToSquared` / `dx*dx + dz*dz`), а расчёт дистанции до осы в `sound.updateWaspBuzz` и `pushHud` пропускается (`999`), когда оса не активна.
  2. В `pluckThicketString()` и `rescueAraneaInNest()` добавлена мягкая тактильная отдача (`hitstopTimer`, `trauma` с учётом `reducedEffects`, `spiderSquashY`).
  3. В `pushHud()` экранные координаты проекции Паутина (`spiderScreenPos.xPct`/`yPct`) округляются до десятых долей процента для снижения лишних DOM-пересчётов.
- **Проверка инвариантов:** Хитбоксы, баланс, разделение React/Three.js, управление и аудио полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 3 | Проход 17/18 | Инструкция: Super.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён финальный инженерный аудит третьей волны:
  1. Проверены все `onBeforeCompile` / `customProgramCacheKey`, вызовы `dispose()`, `Math.hypot()` и `.distanceTo()` во всех модулях `src/game/`: утечек GPU-ресурсов и конфликтов шейдерных программ не выявлено.
  2. В `engine.ts` (секция пульсации росы активного якоря в `stepSimulation`) устранены покадровые вызовы `_dummy.updateMatrix()` и `setMatrixAt()` на `anchorDewInst` за счёт прямой записи диагональной матрицы в `Float32Array` (`instanceMatrix.array`), а запись цвета в `instanceColor.array` теперь выполняется только при смене активного якоря (`prevActiveDewIdx !== activeIdx`).
- **Проверка инвариантов:** Asset Immunity, физика, шейдеры, сценарий и аудио полностью сохранены. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Волна 3 | Проход 18/18 | Инструкция: 3D.txt]
- **Измененные файлы:** `src/game/models.ts`, `object_catalog.md`
- **Суть правок и ожидаемый эффект:** Завершена художественная переработка верхних незакрытых позиций из `object_catalog.md` (Приоритет 3 #20 и #21) с тремя раундами визуальной проверки и полировки в headless Chromium:
  1. **Архитектура Осиного Улья (`fortressColInst`, `araneaCocoon`, `waxVeil`)**: колонны крепости заменены на скульптурные рифлёные столбы с шестигранными плинтусами, капителями, 6 витыми рёбрами, сотовыми ячейками в межосевых нишах и восковыми каплями; кокон Аранеи перестроен в ребристый янтарно-восковой купол с 18 сотовыми пластинами (`InstancedMesh`), 3 спиральными шёлковыми жгутами, точно прилегающими к профилю оболочки, и 8 потёками воска (с устранением пересечения валуна `rock_nettle_flank` в Актe III и заменой чешуйчатой карты `waxMat` на органическую фактуру воска); подол `waxVeil` королевы дополнен 12 восковыми подвесками.
  2. **Тайники под корнями Успоха (`rootCacheBarkInst`, `rootCacheAmberInst`)**: простые цилиндры и додекаэдры заменены на переплетённые корневые арки-ниши с контрфорсами, боковыми трутовиками и чашей с планарной UV-развёрткой без стяжки к центру, укрывающие парящую гранёную шестиугольную слезу янтаря в перевязи (совместимую с изменением цвета `instanceColor` в `engine.ts`).
- **Проверка инвариантов:** Коллизии, логика квестов/спасения Аранеи, управление, разделение React/Three.js, `.dispose()` и аудио не затронуты. Визуальный аудит в Chromium (`c2p18-v2-rootcache.png`, `c2p18-v2-cocoon.png`, `c2p18-v2-queen-veil.png`, `c2p18-v3-pillar.png`, `c2p18-v3-fortress-live.png`, 0 ошибок консоли) подтвердил отсутствие зазоров, наложений и корректность материалов. Пройдены `tsx --test` (61/61), `tsc --noEmit` (`lint_applet`) и `compile_applet`.



