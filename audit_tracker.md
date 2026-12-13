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
