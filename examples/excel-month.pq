// Excel: Data > Get Data > From Other Sources > Blank Query > Advanced Editor, paste, then Close & Load.
// Change the URL for another month: https://api.gramaty.app/v1/archive/YYYY/MM.json
let
    Month = Json.Document(Web.Contents("https://api.gramaty.app/v1/archive/2026/12.json")),
    Rows = List.Transform(Month[days], each [
        Date = Date.FromText(_[date]),
        Buy21 = _[prices][#"21"][close],
        Sell21 = _[prices][#"21"][close_sell]
    ]),
    Result = Table.FromRecords(Rows)
in
    Result
