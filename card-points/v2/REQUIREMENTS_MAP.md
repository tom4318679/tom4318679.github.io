# 信用卡與點數情報中心 V2 — 需求與模組 MAP

更新：2026-12-06（JST）｜基準：Preview 0.3（父提交 34dab6e），`ed751f30d3cb0b83e42d7a2c311aa84f12a6618f`
機器可讀索引：`requirements-map.json`。發布執行契約：`publish-config.json`；操作手冊：`PUBLISHING.md`。
本 MAP 是設計／交接索引，不是 Reader 的 runtime 設定；實際啟用頁面以 `pages.json` 為準。
正式入口 `card-points/` 與每兩天既有排程仍維持原狀；V2 在 `card-points/v2/` 隔離預覽。

## 0. 接手順序

1. 讀本 MAP、publish-config、PUBLISHING、pages、manifest，再讀 descriptor 及相關 section。先確認 live main HEAD，不以聊天記憶代替 Git。
2. 按需求 ID 找責任模組，先看實際檔案，區分 prototype/scaffold/planned/contract-only。
3. 改動前確認依賴及責任邊界；完成後更新 MAP 狀態、實際檔案路徑、驗收結果，必要時同步發布契約與手冊。
4. 不改 V1、不切正式 TASK，直到明確批准及驗收。公開頁驗證與 GitHub 讀回是兩回事。

## 1. 核心原則

- V1 正式網站與現行排程不動
- 靜態 GitHub JSON；不新增 DB、API、伺服器或付費服務
- 共通 Reader；頁面獨立，分類可增減；不將商業內容寫入 HTML/JS
- 卡片 ID 永久；不公開持卡及私人旅遊資料
- 正式期別不可覆寫；manifest last；允許引用舊資料並明確標示狀態
- 不以節省成本為由刪除有價值的情報；每項優先官方詳細 URL
- 跨分類使用權威來源及引用，不複製資料
- 每次功能變更同步 MAP、publish-config（若契約改動）、PUBLISHING（若流程改動）及驗收證據

## 2. Requirements MAP（目標與實際分開）

| ID | 功能 | 目標分類/檔案 | 現行分類 | 狀態 | 責任與內容 |
|---|---|---|---|---|---|
| REQ-01 | 本期重點 | overview | overview | prototype | 摘要本期高價值新增及變動，引用原始情報 ID；不複製優惠條款。 |
| REQ-02 | 信用卡優惠 | offers | offers | prototype | 發卡行及個別卡片活動；記錄資格、期限、回饋、官方活動網址。 |
| REQ-03 | 新卡入會考察 | signup | signup | scaffold | 目前入會獎勵及近一年、近兩年已確認最高；年費、消費門檻、期限、渠道、點數種類及歷史證據。 |
| REQ-04 | 國際卡組織 | networks | networks | scaffold | Visa、Mastercard、JCB、AMEX、Diners Club 跨發卡行活動；區分卡組織共通與發卡行專屬。 |
| REQ-05 | 飯店會員 | hotels | hotels | scaffold | 住宿加碼、免費住宿、會員資格、促銷、訂房平台活動。 |
| REQ-06 | 航空與哩程 | airlines | airlines | scaffold | 特典票、燃油費、轉點、機票促銷、哩程累積。 |
| REQ-07 | Status Match | status-match | status-match | scaffold | 航空、飯店、租車會籍匹配及挑戰。 |
| REQ-08 | 電子支付 | payment | payment | scaffold | ANA Pay、Revolut、Suica 等儲值、支付回饋及重疊限制；其他支付產品可擴充。 |
| REQ-09 | 權益改惡與改善 | benefit-changes | benefit-changes | scaffold | PP、年費、保險、回饋排除及轉點比例等前後變化。 |
| REQ-10 | 即將截止 | derived:expiring | expiring | prototype | 跨分類由 Reader 依 JST 計算未來 14 天內（含當日）截止的重要活動。 |
| REQ-11 | Priority Pass 比較 | pp | pp | scaffold | 金卡、白金、頂級及其他高階卡；年費、PP 資格、免費次數、日本/海外餐廳、家族卡、免費同伴及備註；文字改惡/改善。 |
| REQ-12 | 歷史快報 | manifest.json | history | prototype | Manifest 驅動期別查詢；歷史快照不因分類改版而失效。 |
| REQ-13 | 我的信用卡 | cards.json | global | prototype | 固定可見的全站持卡入口及內嵌設定區；支援一般卡、金卡以上、別名搜尋、LocalStorage；PP 與明確 cardIds 的優惠篩選。 |
| REQ-14 | 情報來源管理 | sources.json | sources.json | scaffold | 按分類、發卡行、品牌、飯店、航空建立官方來源清單和調查覆蓋記錄。 |
| REQ-15 | TASK 發布及恢復 | publish-config.json | publish-config.json | contract-only | 既有每兩天 10:00 JST 排程自動發布 V2，增量調查、來源確認、JSON 分檔、manifest 最後更新及私人短摘要。 |

狀態：prototype=基礎程式已寫入、未完整 UAT；scaffold=框架、內容待補；planned=尚未實作；contract-only=契約初版、未正式執行。

## 3. Module MAP（檔案與單一責任）

| ID | 路徑/模組（相對 V2） | 狀態 | 責任 | 邊界 |
|---|---|---|---|---|
| MOD-01 | `index.html` | existing | 固定 HTML shell、全站入口、導航容器、我的信用卡入口 | 不承載每日內容 |
| MOD-02 | `assets/app.js` | existing | Reader、群組導航、渲染、跨分類讀取與狀態呈現；純邏輯由 core.js 負責 | 保持無卡種或優惠硬編碼；未來依責任拆分 |
| MOD-03 | `assets/preferences.js` | existing | 本機持卡選擇、儲存、通知 | 只依 cards.json；不依 issue；不寫遠端 |
| MOD-04 | `assets/style.css` | existing | 共通響應式樣式及深色模式 | 不寫入優惠或資料規則 |
| MOD-05 | `pages.json` | existing | 頁面 Registry；現有六分類 | 目標可配置群組及分類；新增既有元件頁不改 Reader |
| MOD-06 | `cards.json` | existing | 公共信用卡主檔；24 卡穩定 ID、名稱、等級 | 目標增 issuer/network/networkTier；必要時多發卡版本分 ID |
| MOD-07 | `manifest.json` | existing | 唯一正式期別指標（目前 preview） | 不指向未完成檔；不混入 V1；不得因重跑重複 |
| MOD-08 | `data/YYYY-MM-DD.json` | existing | descriptor：每期 section path、status、checkedAt | 每個已啟用資料分類都有有效引用；舊期不受新 registry 破壞 |
| MOD-09 | `data/YYYY-MM-DD-SECTION.json` | existing | 分類內容：schemaVersion, section, title, blocks | 只寫該類權威資料；其他頁引用，不複製 |
| MOD-10 | `sources.json` | existing | 來源註冊初版；尚待核實官方來源與覆蓋。 | 與每日內容分開；不硬編碼到 Reader |
| MOD-11 | `publish-config.json` | existing | 機器可讀發布流程、路徑、狀態、禁止事項 | 不是頁面內容；正式排程未切換 |
| MOD-12 | `PUBLISHING.md` | existing | 發布與恢復操作手冊 | 以 live config 為發布契約 |
| MOD-13 | `REQUIREMENTS_MAP.md` | new | 人類交接、責任矩陣、依賴、任務與驗收 | 每次功能改動同步 |
| MOD-14 | `requirements-map.json` | new | 機器可讀需求 ID、模組、目標與狀態 | 不作 runtime registry；避免雙重執行配置 |
| MOD-15 | `assets/core.js` | existing | 純函式路徑驗證、歷史導航、canonical ID 索引、引用、期限、明確持卡適用性 | 唯一 canonical item/change ID；不生成重複內容 |
| MOD-16 | `驗證工具（位置未定）` | planned | schema、引用、穩定 ID、來源、發布回歸驗證 | 失敗阻止正式 manifest 前進 |

## 4. 依賴 MAP

```text
目前：
 index.html → app.js → pages.json + manifest.json
                      → descriptor → section JSON → notes / offers / table
                      → history (manifest)
 index.html → preferences.js → cards.json + LocalStorage
             app.js / PP table → preferences API (cardId)
 TASK → publish-config + PUBLISHING → data → descriptor → manifest（正式遷移未執行）

目標（尚未全實作）：
 pages registry → Reader → descriptor → 各獨立 section（lazy load）
                            → 共通索引 / 引用解析 → overview / expiring / changes
 cards.json → preference service → eligible cardIds / network / issuer 條件
 sources.json → TASK 調查 → section snapshots → validator → manifest 最後切換
```

權威資料與衍生檢視分離：發卡行活動屬 offers；卡組織共通屬 networks；入會屬 signup；旅遊活動分 hotels/airlines/status-match；PP 長期現況屬 pp；權益變更屬 benefit-changes（PP 頁引用同一變更）。摘要、到期、持卡篩選與歷史不另存完整重複活動。跨頁索引、引用格式及修訂檔名仍需設計並驗證。
同一活動涉及多分類時只選一個 canonical owner，其他分類以 ID 引用。既有 ANA 訂房哩程可按活動主要目的歸一類，避免 hotels/airlines 各存一份。

## 5. 驗收 MAP

| ID | 渲染方式 | 驗收標準 |
|---|---|---|
| REQ-01 | notes; 未來跨分類引用 | 摘要可追溯原始情報；未核實分類清楚標記 |
| REQ-02 | offers | 持卡篩選使用已核實 cardIds；不得因卡名相似推斷 |
| REQ-03 | table, notes | 同口徑比較；樣本不足標明已確認最高及涵蓋範圍 |
| REQ-04 | offers, notes | 品牌、等級、發卡地及指定發卡行限制有來源；不得以品牌推斷適用 |
| REQ-05 | offers, notes | 原 travel 中飯店情報歸入此處；原歷史仍能讀取 |
| REQ-06 | offers, notes | 訂票和搭乘期限、幣別、轉點比率及來源可追溯 |
| REQ-07 | offers, table, notes | 來源會籍、目標會籍、申請及挑戰期限、限制明確 |
| REQ-08 | offers, table, notes | 區分儲值可用與是否回饋；逐段驗證，不保證未核實疊加 |
| REQ-09 | notes, table | 變更前後、生效日、受影響卡片與官方來源；共用 change ID |
| REQ-10 | derived offers | 不另寫重複 JSON；過期、未知日期及未核實分開；按活動 ID 去重 |
| REQ-11 | table, notes | 現有 24 卡 ID 關聯；true/false/null 明確；區分零次、不限、未知；權益來源與核實日 |
| REQ-12 | derived history | 每期唯一；讀取舊 descriptor、舊分類；正式快照不可覆寫 |
| REQ-13 | preferences.js | 入口始終可見；選擇、清除、重載保存、PP 即時篩選；儲存失敗明示；不傳輸私人持卡。 |
| REQ-14 | task configuration | 來源網址可定位詳細資訊；明確區分已查無變動、未查及失敗 |
| REQ-15 | publishing contract | 單次排程可完成；未查明示；結構或寫入失敗不切換；不設固定情報上限；前三期觀察。 |

## 6. TASK MAP（執行順序）

前次 V2-01 至 V2-04：盤點、Reader/Registry、初版 JSON 契約、GitHub 預覽寫入已完成；未包含完整 UAT。Preview 0.2 已加入 cards/preferences。
| 任務 | 內容 | 需求關聯 | 狀態 |
|---|---|---|---|
| V2-05 | 公開網頁及 LocalStorage 驗收 | REQ-11, REQ-12, REQ-13 | pending |
| V2-06 | 按完整需求恢復 Registry 分類及 travel 歷史相容 | REQ-04, REQ-05, REQ-06, REQ-07, REQ-09 | implemented-awaiting-uat |
| V2-07 | 共通引用、跨分類到期、持卡適用條件及來源管理 | REQ-01, REQ-02, REQ-04, REQ-09, REQ-10, REQ-13, REQ-14 | partial |
| V2-08 | 分批建立 PP、入會歷史及官方來源；不阻擋每期增量更新 | REQ-03, REQ-05, REQ-06, REQ-07, REQ-08, REQ-11 | pending |
| V2-09 | 最小來源/JSON/引用/發布檢查與單次排程可負荷試跑 | REQ-12, REQ-15 | pending |
| V2-10 | V2 自動發布遷移及前三期觀察 | REQ-15 | approved-migration-first-run-pending |

後續任務以可以一次完成多項驗收為目標；每次調查不重寫 HTML/JS。日常發布只改有變動的 JSON 與必要索引。正式切換前確認現行排程完整指令及遷移策略（每兩天、資訊覆蓋及私人摘要不減少）。
已發布快照不可覆寫；若需要修訂版，先完善 Reader 路徑及索引契約；不可因現有正則不支援而直接覆寫正式資料。歷史頁應依期別可用分類讀取，不因新增頁面而讓舊期失效。

## 7. 已知缺口／本次未實作

- 公開部署及瀏覽器 UAT 未驗證
- PP 24 張皆未核實；入會歷史未填
- 四項既有活動沿用未重新核實；新增分類為空框架
- sources.json 只含待調查目標及沿用網址；非官方來源驗證完成
- 其他優惠持卡適用性需逐項核實 cardIds；目前未填
- 正式遷移已批准；首期排程與公開頁面驗證仍待執行。

## 8. Preview 0.3 實作紀錄（優先於舊架構示意）
- 12 頁群組導航，10 個獨立 JSON 分類、2 個衍生頁 history/expiring；原 travel JSON/descriptor 保留以供舊期相容。
- 修訂檔 `.rN.json`、canonical 引用、共通索引、到期判斷、明確 cardIds 篩選已建立；來源註冊表為待核實初版。
- 純函式檢查：revision=PASS, date=PASS, navigation=PASS, uniqueOffers=PASS, references=PASS, expiry=PASS, unknownEligibility=PASS, explicitEligibility=PASS。實際瀏覽器及正式排程未驗收。

## 9. 營運優先方針（2026-12-06，優先於先前過度完整的規劃）

本網站本質是資訊收集與呈現，不是金融交易系統。現行架構足夠，先停止增加不必要的工程複雜度。以 `publish-config.json#operatingPolicy` 為執行契約。

| 調查項目 | 頻率與責任 |
|---|---|
| 信用卡、國際卡組織、飯店、航空、Status Match、權益變動 | 每兩天輕量掃描主要官方新公告及活動，不強制全品牌窮舉 |
| 入會優惠、電子支付 | 每週輪替深入檢查，有重要新消息即更新 |
| PP 比較總表 | 每月輪替核對，有權益改惡或改善即更新 |
| 初始完整資料與歷史 | 分批補建，不作為例行發布的前置條件 |
| 即將截止、歷史 | Reader 衍生，不重複生成 |

最低驗收：來源、日期與條件、JSON、引用、讀回及 manifest 最後更新。未查分類沿用舊資料與原核實日期並標示未查，並非發布失敗；結構、寫入或讀回失敗才阻止切換。無固定情報項目上限，但預留發布資源，避免為低價值工程工作而中斷整期。網站與 MAP 只在功能變動時更新。先試跑完整流程，再決定是否需要額外工程。

## Preview 0.4 — 持卡設定入口
- V2 全站固定顯示「我的信用卡」及可展開設定區，不依賴 dialog 或 hidden 按鈕；PP/優惠篩選可直接跳至設定區。
- 卡片主檔擴充一般卡與別名搜尋；一般卡不自動加入 PP 比較表，權益不推斷。沿用 LocalStorage key，保留既有選擇。
- 不改 V1 或正式排程；公開部署與真實瀏覽器驗收尚待確認。

## Preview 0.5 — PP 資料與持卡連動
- PP 資格已有官方依據 16/24 張，細項未知保留 null；MUFG 2026/12/02 權益變更已入 benefit-changes，PP 引用。
- 入會比較可篩選未持有卡；舊 AMEX 感應活動按原條款映射持卡（未重核），帳戶限定活動不得宣稱適用。
- 只修補必要功能；例行 TASK 不增加工程負荷，正式排程不動。

## 正式遷移決議（2026-12-06，優先於舊版預覽限制）
- 使用者已批准 V2 自動發布；保留原每兩天 10:00 JST 的 TASK，不增設排程。首期預計 2026/12/08。
- V2 是唯一排程寫入目標；V1 保留唯讀及回滾用途，既有歷史 JSON 不改。例行發布不需再次確認，僅公開資訊發布已授權，其他外部操作不授權。
- 先觀察前三期；GitHub 讀回、Pages 部署及排程執行分別報告，不把預期視為實際成功。前述預覽時期紀錄為歷史，不再作為執行限制。
