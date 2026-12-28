# 班級點餐系統

幫班級統一訂餐的網頁工具：選擇點餐的班級或學生、依分類點選餐點，自動整理出兩份清單。

- **店家總單**：跟店家點餐用，同樣的餐點會合併數量。
- **各班／個人帳單**：方便收錢，列出每個人點了什麼、要付多少。

打開 `index.html` 就能使用，不需要安裝。

## 抽獎結果登錄

`lottery/index.html`：輸入抽獎名稱與獎品，用打字、語音、拍照或貼上名單登錄得獎學生，自動排成紅榜圖片。

- 可下載公告圖片（PNG）、下載試算表（CSV），或複製文字公告貼到群組。
- 公開張貼時可勾選「姓名遮一個字」。
- 名單只存在使用者自己的瀏覽器裡，不會上傳。Chrome 的語音輸入會由瀏覽器廠商的服務辨識；照片辨識工具首次使用時從網路載入，照片在裝置上處理。

## GPS 路段里程查詢

`milepost/index.html`：把 GPS 座標（例如 `N23.35093,E120.32753`）轉成高速公路公里數，或平面道路的路名與行政區，並附 Google 地圖連結。

- 可貼上座標、讀取行車紀錄器截圖，或用手機定位；行車連續定位時會判斷南下、北上。
- 國道里程來自高速公路局「[國道百公尺里程樁](https://data.gov.tw/dataset/95016)」（112 年），存在 `milepost/data.js`；資料更新時用 `milepost/build.py` 重新產生。
- 座標會送到 OpenStreetMap 查路名，也會送到 Google 顯示地圖；截圖只在裝置上辨識。

## 其他專案

原本放在這裡的教學工具已經各自搬到獨立專案：

| 專案 | 網址 |
| --- | --- |
| 寶石鑑定室～西拉雅國家風景區官田遊客中心 | https://marypingu213-code.github.io/siraya-nsa-trip/ |
| 校外教學數學遊戲（遊覽車座位、電梯分批） | https://marypingu213-code.github.io/classroom-trip-math-game/ |
| 作文小幫手：那次，我流下眼淚 | https://marypingu213-code.github.io/essay-tears/ |
| 圓的周長與面積 | https://marypingu213-code.github.io/diamond-math/circle/ |
| 快樂語詞遊樂園 | https://github.com/marypingu213-code/happy-ch |
