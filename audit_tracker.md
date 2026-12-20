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

### [Цикл 1 | Проход 1/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Реализована биомеханика массы, суспензии и контакта с опорой для Паутина без единой аллокации в rAF:
  1. В `computeSpiderBiomechanics` (`rules.ts`) добавлены `landingFlex` (зависимый от `squashY` сжатия тела на земле) и `turnSpinBias` (дифференциальная поправка шага для левых/правых ног при повороте).
  2. В `engine.ts` посадка масштабируется по скорости удара (`impactSeverity` из `spiderVelY`), добавляя пропорциональную суспензию всех 8 ног (разведение `hip.z`, амортизирующий сгиб `knee.z` вверх и компенсация `ankle.z`/`tarsus.z`), лёгкую камерную травму при тяжёлых падениях (с учётом `reducedEffects`), латеральный перенос центра масс (`comSway`), плавный переход `airReach` через апекс прыжка вместо скачкообразного переключения знака, а также шагающее переступание ногами при развороте на месте (`turnStride` + `turnSpinBias`).
- **Проверка инвариантов:** Хитбоксы, коллизии, управление, структура React/Three.js, 0-GC бюджет и аудио не изменены. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 1 | Проход 2/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/textures.ts`, `src/game/models.ts`
- **Суть правок и ожидаемый эффект:** Повышена материальная достоверность процедурных PBR-карт и оптимизирована память генерации без потери качества ассетов:
  1. В `textures.ts` добавлены калиброванные карты шероховатости `birchBarkRoughness` (матовые тёмные чечевички против сатиновой бересты), `rottingLogRoughness` (влажные волокна против рыхлого мха) и `waspScaleRoughness` (полированные хитиновые тергиты против матовых межсегментных швов).
  2. В `createProceduralTextures()` временные массивы высот (`floorHeights`, `birchHeights`, `pineHeights`, `logHeights`, `mossHeights`, `metalHeights`) переведены на переиспользование пула `getScratchHeightBuffer`, а телеметрия `onProgress` выровнена по более плавным вехам (`0.05..1.0`).
  3. В `models.ts` новые карты шероховатости привязаны к `logMat`, `darkWoodMat`, `birchMat`, `scaleArmorMat`, `queenShellMat` и `queenGoldMat`.
- **Проверка инвариантов:** Полный жизненный цикл `.dispose()` текстур, геометрии, хитбоксы и аудио не затронуты. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 1 | Проход 3/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Добавлена инерционная вторичная кинематика, дыхание и реактивность для ключевых NPC и боссов:
  1. **Хряжь-Сякая (`stepWaspMotion`)**: голова, крен тела, брюшко и яйцеклад демпфируются через `THREE.MathUtils.damp()` для правдоподобной инерции после пикирования; задние крылья получили согласованный скручивающий шаг (`pitchTwist * 0.72`).
  2. **Великаны Верзилы (`stepCampaignActs`)**: добавлена осадка корпуса при опоре пятки (`heelImpact`) и плавное сканирующее поворачивание торса с фонарём (`torsoGroup.rotation.y`).
  3. **Старшие пауки Успох и Аранея (`animateTalkingSpiderRig`)**: добавлены ритм дыхания, речевые кивки тела, синхронное шевеление брюшка/хелицер и живая микровибрация чувствительных волосков (`uSetaeTime`/`uSetaeAmp`).
  4. **Стрижи (`animateRealmVistas`)**: добавлено чередование быстрых взмахов крыльев и планирующего парения на крене с раскрытием хвостового веера.
- **Проверка инвариантов:** Хитбоксы боссов, спасение, диалоги, 0-GC бюджет и аудио не изменены. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 1 | Проход 4/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/clothPhysics.ts`, `src/game/engine.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Углублена физика ткани Верле и тактильная отдача сюжетных взаимодействий без потери 0-GC-дисциплины:
  1. В `SilkClothSim` (`clothPhysics.ts`) добавлены параметры `wetness` (тяжёлое провисание намокшего шёлка под дождём в Актe II) и `frostStiffness` (зимняя жёсткость шёлка при обмерзании в Зимней Короне).
  2. В `engine.ts` в симуляцию мантии и паруса передаются локальный угол ветра относительно поворота Паутина (`worldWindAngle - this.spiderYaw`), импульсы отрыва при прыжке (`launchImpulseBurst`) и крюке (`grappleBurst`), а также влажность/мороз.
  3. В ключевых взаимодействиях расширений сценария (Теплица, Подулье, Роща Памяти, Зимняя Корона) добавлена дозированная отдача (`spiderSquashY`, `hitstopTimer`, `trauma`) со строгим соблюдением настройки `reducedEffects`.
- **Проверка инвариантов:** Физика крыльев/коллизий, управление, все аудиовызовы и тесты полностью сохранены. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.



### [Цикл 1 | Проход 5/21 | Инструкция: Super_Real.txt (Аудит)]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит и дедупликация кода Цикла 1 без удаления или упрощения каких-либо ассетов, биомеханики или шейдеров:
  1. Выделен общий метод `applyActionFeedback(squashY, traumaBoost, hitstopSec)`, объединивший 13 повторяющихся блоков тактильной отдачи (рывок, крюк, Теплица, Подулье, Роща Памяти, Зимняя Корона, струны Чащи, кокон Аранеи, поимка мухи) с единой проверкой `settings.reducedEffects`.
  2. Два отдельных буфера `_sailClothInput` и `_mantleClothInput` объединены в единый статический буфер `_clothStepInput`, заполняемый через общий метод `stepSilkCloth()` в `animatePavutin()`.
- **Проверка инвариантов:** Биомеханика Паутина, кинематика NPC/боссов, физика ткани Верле, все PBR-карты, хитбоксы и аудио полностью сохранены. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 1 | Проход 6/21 | Инструкция: 3D_Real.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/engine.ts`, `src/App.tsx`, `object_catalog.md`
- **Суть правок и ожидаемый эффект:** Завершена скульптурная переработка двух позиций из `object_catalog.md` (Приоритет 3 #22 и #23) до уровня AAA с несколькими раундами визуальной проверки и полировки в headless Chromium:
  1. **Коконы забытых мотыльков (`mothCocoonShellInst`, `mothCocoonCoreInst`, `mothCocoonCradleInst`)**: оболочка заменена на веретенообразный ребристый кокон (`LatheGeometry`) с 3 переплетёнными спиральными жгутами шёлка (`CatmullRomCurve3` + `TubeGeometry`), верхним узелком, картой нормалей `spiderLegBandNormal` и шейдером Френеля; ядро заменено на скульптурную куколку мотылька со сложенными полулунными крыльями (`ExtrudeGeometry`), усиками и ореолом; добавлена заземлённая арочная ветвь-держатель с нитью подвеса (`mothCocoonCradleInst`) и полным `.dispose()`.
  2. **Старая Мельница, канава Акта II и Зерёшки-узлы Акта IV (`millTower`, `windmillBlades`, `ditchRim`, `zereshkiMeshes`)**: мельница получила ступенчатый каменный цоколь, деревянную башню с калиброванной UV-развёрткой, 10 стоек, 24 гонтовых лемеха свеса (`InstancedMesh`), дормер вала, X-дверь с фонарём, светящиеся окна, тыловое водило и 4 решётчатых маха с изогнутыми парусами; канава (`ditchRim`) получила повторяющий склон земляной вал, 18 деревянных кольев и конформную лужу воды; небесные Зерёшки (`zereshkiMeshes`) перестроены в витые узлы тени (`TorusKnotGeometry` с хитиновой фактурой), два обруча, 6 орбитальных граненых кристаллов (`InstancedMesh`), хвост и лунно-каменное сердце (с dev-методом `qaInspect` для детерминированного визуального контроля).
- **Проверка инвариантов:** Коллизии, радиусы сбора коконов, распутывание Зерёшек, логика Косилки, `.dispose()` и аудио не затронуты. Визуальный аудит в Chromium (`c1p6-v2-cocoon.png`, `c1p6-v2-windmill.png`, `c1p6-v3-zereshek.png`, `c1p6-v4-ditch.png`, 0 ошибок консоли) подтвердил отсутствие артефактов и чёткость силуэтов. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 1 | Проход 7/21 | Инструкция: Optimaze_Real.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён пост-волновой аудит производительности Цикла 1 (0-GC в `requestAnimationFrame`, GPU-буферы, инстансинг и кэши):
  1. **Отсечение скрытых в мирах-расширениях и далёких инстансов (`animateFloraAndCaches`)**: при нахождении в `greenhouse`/`underhive`/`memory`/`winter` (где `moonBudGlowInst`, `moonBudCalyxInst`, `rootCacheAmberInst`, `mothCocoonShellInst` и `mothCocoonCoreInst` скрыты через `hollowOnlyVisuals`) пропущены матричные вычисления и GPU-загрузки `instanceMatrix.needsUpdate`; в основных мирах для `mothCocoonShellInst`/`mothCocoonCoreInst` добавлен радиус видимости 32 м и флаг `anyMothUpdated`, исключающий лишние загрузки буфера в GPU.
  2. **Кэширование высот и устранение покадровых аллокаций (`animateRealmVistas`)**: статические высоты призм и восходящих потоков вынесены в константы `GREENHOUSE_PRISM_Y` и `WINTER_UPDRAFT_Y` (минус 6 вызовов `groundHeightAt` на кадр), а в ветке `memoryGroup` убрано создание временного массива `doneFlags` на каждый кадр.
  3. **Консистентность кэша петель и очистки сцены**: `this.loopCache.clear()` добавлен в `clearDynamicWebMeshes()` для безопасного перезапуска и возврата в меню без устаревших путей графа. Проверено отсутствие утечек `.dispose()` по всем новым ассетам Прохода 6 и сохранение `customProgramCacheKey` для всех шейдерных хуков.
- **Проверка инвариантов:** Управление, сценарий, хитбоксы, скульптурная геометрия и аудиосистема не затронуты. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Проход 8/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Реализована природная реактивность водной глади, прибрежного тумана и атмосферного лунного света без единого нового вызова отрисовки или аллокации в `rAF`:
  1. **Реактивная рябь от Паутина и капель дождя на пруду (`pondWaterUniforms.uSpiderPos`, `uRainIntensity`)**: фрагментный шейдер пруда (`pondWaterMat`) дополнен затухающими концентрическими волнами следа при скольжении Паутина над водой и процедурными кольцами от капель дождя в ненастную погоду Актa II.
  2. **Адвекция прибрежного тумана от силы ветра (`pondMistUniforms.uWindStrength`)**: скорость переноса слоёв тумана в `pondMistMat` теперь напрямую модулируется текущей силой ветра `windStrengthUniform`.
  3. **Ветровое дыхание лунных лучей и многогармоническое мерцание светлячков (`engine.ts`)**: `moonBeamsGroup` мягко покачивается с фазой порыва ветра, а `pondFireflyLight` использует двухчастотную органическую модуляцию.
- **Проверка инвариантов:** Хитбоксы, коллизии, квесты, 0-GC бюджет `rAF` и аудио не изменены. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Проход 9/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Повышена кинетическая выразительность крюка-паутинки, полёта и резонанса свежей паутины при полном сохранении 0-GC-бюджета:
  1. **Плавная траектория крюка-паутинки, разворот корпуса и стойка прыжка (`triggerGrapple`, `stepSimulation`, `animatePavutin`)**: линейная интерполяция крюка заменена на S-образную кривую (`smoothstep`), добавлен плавный разворот `spiderYaw` к цели и аэродинамическая поза лап (передние пары тянутся к якорю, задние поджаты сзади), а приземление унифицировано через `applyActionFeedback(0.78, 0.22)`.
  2. **Натянутая силовая нить крюка (`updateTargetingVisuals`)**: во время активного полёта `trailingFilamentMesh` натягивается от хелицер Паутина прямо к якорной точке `grappleAnchorPos` с высокочастотной вибрацией натяжения.
  3. **Затухающий щипковый резонанс новой паутины (`createClosedWebMesh`, `webPulseEntries`)**: свежеспряденные кольца и капли росы в течение 1.35 с переливаются экспоненциально затухающей гармошкой натянутой струны, после чего переходят в спокойное дыхание ветра.
- **Проверка инвариантов:** Хитбоксы, физика коллизий, точки зацепа, тайминги и аудио не изменены. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Проход 10/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Повышена реалистичность пластики боссов, мельницы и миров-расширений в `animateRealmVistas()` при сохранении 0-GC-бюджета:
  1. **Порывы ветра мельницы и демпфированный крен Косилки (`fieldsGroup`)**: лопасти старой мельницы получили турбулентную ветровую модуляцию скорости и лёгкую осевую прецессию, а крен застревания Косилки в канаве (`chassisTilt`) плавно демпфируется вместо мгновенного перескока углов, с мерцанием угасающего прожектора.
  2. **Дыхание Затмения и прецессия Зерёшек (`skyGroup`)**: `shadowCoreMesh` получил органическое дыхание короны, а нераспутанные Зерёшки — двухосевую прецессию и плавное демпфированное сжатие при распутывании.
  3. **Живая динамика миров-расширений (`greenhouse`, `underhive`, `winter`)**: маятниковый кач фонаря Верзилы, двухосевая прецессия выровненных призм, грудное дыхание-крены Королевы Подулья и многоосевое колыхание кометного хвоста и звёзд Зимней Короны.
- **Проверка инвариантов:** Хитбоксы, радиусы квестов, сценарий и аудиосистема не затронуты. Пройдены `tsx --test` (66/66), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Проход 11/21 | Инструкция: Super_Real.txt]
- **Изменённые файлы:** `src/game/rules.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Реализована уклон-зависимая кинематика шага Паутина и покрыта модульными тестами без влияния на 0-GC-бюджет:
  1. **Уклон-зависимое укорочение шага и учащение каденса (`computeSpiderBiomechanics` в `rules.ts`)**: при движении по крутым наземным склонам (выше порога мягких луговых неровностей `0.12` рад до `0.45` рад) коэффициент усилия подъёма `slopeEffort` плавно укорачивает амплитуду шага до `-16%` и повышает частоту переставления лап до `+12%`, сохраняя плавный шаг по пологим холмам и игнорируя склон при гидропланировании на воде.
  2. **Модульный тест уклонной походки (`rules.test.ts`)**: добавлен детерминированный тест #67 (`Cycle 2 Pass 11`), проверяющий учащение каденса, сужение шага на крутом склоне и изоляцию водного режима.
- **Проверка инвариантов:** Биомеханика, хитбоксы, управление и аудио не затронуты. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Проход 12/21 | Инструкция: Super_Real.txt (Аудит)]
- **Изменённые файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит и дедупликация кода Цикла 2 без удаления или упрощения каких-либо ассетов, шейдеров или биомеханики:
  1. **Единый сферический разворот Паутина (`dampSpiderYawToward`)**: два повторяющихся блока SLERP-поворота через `_targetQuat`/`_currentQuat`/`_slerpEuler` в полёте на крюке и при фокусировке цели WoW-камеры объединены в общий метод `dampSpiderYawToward(targetYaw, speed, dt)`.
  2. **Единый расчёт силовой нити и очистка завершённых импульсов (`updateTargetingVisuals`, `webPulseEntries`)**: дублированная математика ориентации `trailingFilamentMesh` для крюка и тянущейся нити сведена в единый конвейер с параметрами радиуса и дистанции; по завершении 1.35 с щипкового резонанса паутины `entry.wovenAt` обнуляется, исключая лишние вычисления на последующих кадрах.
- **Проверка инвариантов:** Все водные шейдеры, уклон-зависимая кинематика, физика крюка, пластики боссов и миров-расширений, 0-GC бюджет и аудио полностью сохранены. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 2 | Проход 13/21 | Инструкция: 3D_Real.txt]
- **Изменённые файлы:** `src/game/models.ts`, `object_catalog.md`
- **Суть правок и ожидаемый эффект:** Завершена скульптурная переработка двух позиций из `object_catalog.md` (Приоритет 3 #24 и #25) до уровня AAA с двухэтапной визуальной проверкой и полировкой в headless Chromium:
  1. **Лунные бутоны, маяки Великих Якорей и путевые камни (`moonBudCalyxInst`, `greatAnchorBeacons`, `waystoneBaseInst`)**: бутоны перестроены в 6-лепестковые лотосовые чашечки (`ExtrudeGeometry` со скосами + `LatheGeometry`-чаша) с нектарной каплей, тычинками и шейдером Френеля; маяки получили 3-лапчатый пьедестал, затухающий луч (`beacon_beam_fade_v1`) и корону-астролябию; путевые камни перестроены в менгиры с двурогими навершиями и кольцами сигилов.
  2. **Центральная Коряга с кладовой, Старый Пень и Арки Чащи (`logGroup`, `stumpGroup`, `thicketGroup`, `batchedTwigsMesh`)**: коряга получила продольные борозды, полые торцы (`logCapGeo`), купольную кладовую с порогом, двойной аркой и 2 спирально обвязанными коконами-веретёнами; пень перестроен через `LatheGeometry` с 6 корнями-контрфорсами; трутовики (`polyporeShelfGeo`, `capMat`) после визуальной проверки истончены, перекрашены в кремово-охристый тон с волнистым краем и плотно посажены в кору и ветки-якоря; развилки веток-якорей привязаны к кривой ствола (`forkBaseCurve.getPointAt(0.66)`); арки Чащи усилены спиральными лианами, `InstancedMesh`-шипами и профилированными струнами с колками.
- **Проверка инвариантов:** Коллизии, квесты, управление, `.dispose()` и аудио не затронуты. Визуальный аудит в Chromium (`c2p13-moonbud.png`, `c2p13-thicket.png`, `c2p13-v2-log.png`, `c2p13-v2-stump.png`, 0 ошибок консоли) подтвердил отсутствие зазоров и плавающих элементов. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.


### [Цикл 2 | Проход 14/21 | Инструкция: Optimaze_Real.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён пост-волновой аудит производительности Цикла 2 (0-GC в `rAF`, аллокации при сборке мира, GPU-матрицы, `dispose()` и мост React <-> Three.js):
  1. **Устранение дубликата `CatmullRomCurve3` при сборке веток-якорей (`models.ts`)**: два раздельных блока `if (isHollowAnchor)` в генерации якорей объединены, а развилка переиспользует уже построенную кривую `twigCurve.getPointAt(0.66)` вместо создания повторной `forkBaseCurve` и двух `Vector3` на каждый якорь.
  2. **Кэш высоты земли для пойманных мух (`LiveFly.cachedGround*` в `engine.ts`)**: исключены повторные вызовы `groundHeightAt()` на каждом кадре для пойманных/неподвижных мух в пределах 26 м (пересчёт только при смене мира или смещении свыше 0.2 м).
  3. **Сокращение записи матриц спор прицеливания (`targetSporesInst`)**: единичный базис 3 матриц задаётся один раз при инициализации, а в `updateTargetingVisuals` перезаписываются только 3 координаты трансляции (`base+12..14`). Проверена чистота `rAF`-цикла (0 `new`/`Array.from`/`.filter`/`.map` в строках 6870–8650), покрытие `.dispose()` всех новых мешей Прохода 13 (`trackInst`/`trackGeo`/`trackMat`) и `customProgramCacheKey` для всех шейдерных хуков.
- **Проверка инвариантов:** Управление, сценарий, хитбоксы, скульптурная геометрия, шейдеры, биомеханика и аудио не затронуты. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 3 | Проход 15/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Добавлено физическое раздвигание приземной растительности от корпуса Паутина прямо в вершинном шейдере (0 новых draw calls, 0 аллокаций в `rAF`):
  1. **Радиальное приминание травы, папоротника и крапивы (`spiderBrushUniform`, `applyFoliageWindShader` в `models.ts`)**: вершинная ветвь `foliage_wind_v4` смещает стебли и листья `grassMat`, `fernMat`, `nettleLeafMat` и `stemMat` радиально от текущей позиции `uSpiderBrush` с плавным вертикальным и радиальным спадом (`smoothstep`), переводя мировой вектор толчка в локальный базис `instanceMatrix` (поворот и масштаб каждого куста учитываются точно).
  2. **Поток позиции Паутина (`engine.ts`)**: `this.world.spiderBrushUniform.value.copy(this.spiderPos)` обновляется каждый кадр рядом с `windTimeUniform`.
- **Проверка инвариантов:** Хитбоксы, коллизии, квесты, 0-GC бюджет `rAF` и аудио не изменены. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 3 | Проход 16/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Повышена реалистичность аэродинамики и микро-кинематики мух в `updateFlies()` без изменения баланса ловли и при полном сохранении 0-GC-бюджета:
  1. **Видовая частота взмахов крыльев и всплески борьбы в паутине**: проворные мухи (`nimble`) машут крыльями чаще (74 рад/с), тяжёлые `tearbearer` — глубже и реже (46 рад/с), а пойманные мухи чередуют резкие рывки (×1.38) с короткими паузами усталости (×0.42), синхронно модулируя крылья, размытые веера, жужжальца, хоботок и брюшко.
  2. **Наклон тяги, виражный крен и плавный разворот**: корпус мухи наклоняется вперёд пропорционально горизонтальной скорости, мягко кренится по поперечной составляющей поворота (`turnCross`), покачивается по вертикали в парении и плавно доворачивается к вектору движения по кратчайшей угловой дуге.
- **Проверка инвариантов:** Хитбоксы, радиусы ловли, скорости, ИИ-логика и аудио не затронуты. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 3 | Проход 17/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Усилена физическая живость движений Паутина в `animatePavutin()` без единой аллокации в `rAF`:
  1. **Асимметричное дыхание от нагрузки (`breathPhaseAcc`)**: частота дыхания плавно ускоряется при беге (+1.15), в боевой стойке (+0.75) и от страха (+1.65), а сама волна получила естественную асимметрию вдоха и выдоха (`sin(φ)·0.72 + sin(2φ - 0.8)·0.28`).
  2. **Пыльца/микропыль из пула при спринте (`lastSprintDustStep`)**: на каждом шаговом пике спринта по сухой земле за задними лапами выбрасываются 2 мягкие частицы через существующий `burstMotes(_v1, 2, 0.14)`.
  3. **Предварительная амортизация лап перед приземлением (`landBrace`)**: при быстром снижении (`velY < -0.5`) без крюка лапы плавно разводятся и готовятся встретить опору.
- **Проверка инвариантов:** Хитбоксы, коллизии, квесты, управление и аудиосистема не затронуты. Пройдены `tsx --test` (67/67), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 3 | Проход 18/21 | Инструкция: Super_Real.txt]
- **Измененные файлы:** `src/game/rules.ts`, `src/game/rules.test.ts`
- **Суть правок и ожидаемый эффект:** Добавлены детерминированные биомеханические отклики страха и спринта в `computeSpiderBiomechanics()` и покрыты модульным тестом #68:
  1. **Стабилизация взгляда на спринте (`gazeStab = 0.75`)**: при быстром беге амплитуда поворотов `gazeYaw` и `gazePitch` сглаживается на 25% к направлению движения.
  2. **Защитное поджатие педипальп от страха (`fearGuard`)**: при `fearIntensity > 0.3` когти педипальп плавно сжимаются с напряжённой микро-дрожью даже в покое вдали от якорей.
  3. **Модульный тест #68 (`rules.test.ts`)**: проверяет стабилизацию взгляда при спринте и рост `fingerCurl` при высоком страхе.
- **Проверка инвариантов:** Хитбоксы, баланс, управление и аудиосистема не затронуты. Пройдены `tsx --test` (68/68), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 3 | Проход 19/21 | Инструкция: Super_Real.txt (Аудит)]
- **Измененные файлы:** `src/game/engine.ts`
- **Суть правок и ожидаемый эффект:** Проведён инженерный аудит и очистка краевых случаев Цикла 3 без удаления или упрощения каких-либо ассетов, шейдеров или биомеханики:
  1. **Сброс позы пойманной мухи (`updateFlies`)**: при переходе мухи из полёта в плен к паутине `f.rig.body.position.y` и `f.rig.body.rotation.x` теперь плавно демпфируются к нулю вместо сохранения последнего полётного наклона.
  2. **Сброс фазы пыли спринта (`lastSprintDustStep`)**: при выходе из спринта/прыжке/плавании счётчик шагов сбрасывается в `-1`, чтобы следующий рывок всегда начинался чисто.
- **Проверка инвариантов:** Шейдер раздвигания травы (`spiderBrushUniform`), аэродинамика мух, асимметричное дыхание, стабилизация взгляда и защитный хват педипальп, 0-GC бюджет и аудио полностью сохранены. Пройдены `tsx --test` (68/68), `tsc --noEmit` (`lint_applet`) и `compile_applet`.

### [Цикл 3 | Проход 20/21 | Инструкция: 3D_Real.txt]
- **Измененные файлы:** `src/game/models.ts`, `src/game/textures.ts`, `object_catalog.md`
- **Суть правок и ожидаемый эффект:** Завершена скульптурная переработка двух позиций из `object_catalog.md` (Приоритет 4 #28 и #29) до уровня AAA с двухэтапной визуальной проверкой и полировкой в headless Chromium:
  1. **Листья-укрытия в Небесном Пологе (`shelterLeafPositions`, `shelterLeafGeo`, `shelterDewInst`)**: плоские круги `CircleGeometry` сначала перестроены на `ExtrudeGeometry`, а после проверки в Chromium (`c3p20-leaf.png`) переведены на гладкую параметрическую сердцевидную сетку 22×18 с купольным прогибом, волнистым краем и каплевидным кончиком (убран плоский шов нижней грани); снизу проложены рельефная средняя и 8 боковых жилок (`createTaperedCurveTubeGeo`) с черешком, подвешены 16 капель росы (`shelterDewInst`) и заменён тяжёлый `transmission` на быстрый Fresnel + clearcoat (`sky_shelter_dew`).
  2. **Героические берёзы и кроны чанков (`buildHeroBirch`, `createCurvedFoliageClusterGeo`, `procTrunkGeo`, `procStumpGeo`, `textures.ts`)**: `createCurvedFoliageClusterGeo` усилена до 3 перекрёстных выгнутых плоскостей; героические берёзы получили 28 скрученных кремовых полос бересты (`birchStripGeo`), 5 сужающихся корней-контрфорсов, 5 дугообразных ветвей с поникшими развилками и 48 кластеров кроны; чанковые стволы получили корневые утолщения, а пни — полый профиль `LatheGeometry`; после проверки в Chromium (`c3p20-birch.png`) в `textures.ts` реализована горизонтально-периодическая генерация `birchBarkMap`/`Normal` с переносом штрихов через край и сшиты нормали шва цилиндра (`c3p20-v3-birch.png`), полностью устранив вертикальный шов на всех берёзах сцены.
- **Проверка инвариантов:** Коллизии, радиусы укрытия от дождя/стрижей, квесты, управление, `.dispose()` и аудио не затронуты. Визуальный аудит в Chromium (`c3p20-v2-leaf.png`, `c3p20-v3-birch.png`, 0 ошибок, 0 предупреждений) пройден; папка `.playwright-cli/` удалена. Пройдены `compile_applet` и `lint_applet`.

### [Цикл 3 | Проход 21/21 | Инструкция: Optimaze_Real.txt]
- **Измененные файлы:** `src/game/models.ts`
- **Суть правок и ожидаемый эффект:** Завершён финальный пост-волновой аудит производительности Цикла 3 (0-GC в `rAF`, GPU-буферы, шейдеры, мост React <-> Three.js и `.dispose()`):
  1. **Заморозка статических матриц листьев-укрытий в `skyGroup` (`models.ts`)**: удалён лишний вызов `lGroup.updateMatrixWorld(true)` при сборке и выставлено `matrixAutoUpdate = false; updateMatrix()` для `lGroup`, `lm`, `vm` и `shelterDewInst` (минус 13 лишних пересчётов матриц на кадр в Небесном Пологе).
  2. **Сквозной аудит рендера и утечек**: подтверждено `0` проходов `transmission` во всём коде (после замены `shelterDewMat` на Fresnel + clearcoat в Проходе 20), полное покрытие `customProgramCacheKey` (6/6 хуков `onBeforeCompile`), полное отслеживание `trackGeo`/`trackMat`/`trackInst` для всех новых ассетов Цикла 3 (`birchPeelInst`, `birchLeafInst`, `birchStripGeo`, `procStumpGeo`, `shelterLeafGeo`, `shelterVeinGeo`, `shelterDewInst`, `shelterLeafMat`, `shelterVeinMat`, `shelterDewMat`) и троттлинг `pushHud` через `lastHudPush`.
- **Проверка инвариантов:** Управление, сценарий, хитбоксы, скульптурная геометрия, шейдеры, биомеханика и аудио полностью сохранены. Цикл 21/21 завершён. Пройдены `tsx --test` (68/68), `tsc --noEmit` (`lint_applet`) и `compile_applet`.
