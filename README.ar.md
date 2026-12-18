<div dir="rtl">

# واجهة جراماتي البرمجية لأسعار الذهب في مصر

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/gramatyapp/egypt-gold-price-api/blob/main/examples/gramaty_colab.ipynb)

[English](README.md) · العربية

ملفات JSON مجانية لأسعار **الذهب في مصر**: السعر الحي لكل الأعيرة (24 و22 و21 و18 و14) والجنيه الذهب، كل دقيقة
خلال ساعات سوق الذهب، و**أرشيف يومي منذ 3 مارس 2016**. بلا تسجيل ولا مفتاح ولا حد يومي.

- التوثيق الكامل: **https://gramaty.app/api**
- العنوان الأساسي: `https://api.gramaty.app/v1`
- وصف OpenAPI 3.1: [`openapi.json`](openapi.json) (النسخة الحية: https://api.gramaty.app/openapi.json)
- رخصة البيانات: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ar)، وذكر المصدر شرط
- للتواصل: api@gramaty.app، وللأسئلة والأخطاء: افتح Issue هنا

## اختر طريقتك

| أنت | ابدأ من |
|---|---|
| صاحب موقع أو مدونة | [إضافة WordPress](examples/wordpress/gramaty-gold-price.php) (`[gramaty_gold]`)، أو [رسم بياني للأسعار](examples/chart.html) لأي صفحة (`<div>` واحد وسكربت واحد، بلا مكتبات) |
| صحفي أو باحث | صفحة كل يوم على جراماتي، و[صيغة الاستشهاد الجاهزة](#الاستشهاد-بجراماتي) |
| تعمل على جدول | [Google Sheets](examples/google-sheets.gs) (`=GRAMATY("21")`) أو [Excel Power Query](examples/excel-month.pq) |
| مطوّر | [curl](examples/curl.sh) و[Python](examples/latest.py) و[JavaScript](examples/latest.mjs) و[`openapi.json`](openapi.json) و[Postman](postman/gramaty.postman_collection.json) |
| محلل بيانات | [دفتر Colab](examples/gramaty_colab.ipynb) (pandas ورسم بياني، بضغطة واحدة) أو [شهر إلى CSV](examples/month_to_csv.py) |
| تبني بالذكاء الاصطناعي | [خادم MCP](mcp/) (Claude وCursor)، و[`openapi.json`](https://api.gramaty.app/openapi.json) لـChatGPT Actions، و[`llms.txt`](https://api.gramaty.app/llms.txt) |

## ابدأ في دقيقة

```sh
curl -s https://api.gramaty.app/v1/latest.json
curl -s https://api.gramaty.app/v1/archive/2026/12/14.json
```

## المسارات

| المسار | فيه إيه | الكاش |
|---|---|---|
| `/v1/latest.json` | السعر الحي لكل الأعيرة والجنيه الذهب | دقيقة |
| `/v1/archive/index.json` | السنوات المتاحة وأشكال الروابط | 10 دقائق |
| `/v1/archive/{yyyy}.json` | سنة وكل شهورها | سنة إن اكتملت، وساعة للسنة الجارية |
| `/v1/archive/{yyyy}/{mm}.json` | شهر بكل أيامه | سنة إن اكتمل، وساعة للشهر الجاري |
| `/v1/archive/{yyyy}/{mm}/{dd}.json` | يوم | سنة (لا يتغيّر) |
| `/v1/archive/{yyyy}/{mm}/{dd}/week.json` | أسبوع من الأحد إلى السبت (`dd` = السبت) | سنة (لا يتغيّر) |

## معنى الأرقام

- **`buy` سعر الشراء**: ما يدفعه المشتري للمحل، وهو الرقم الأعلى. **`sell` سعر البيع**: ما يدفعه المحل لمن يبيع ذهبه، وهو الأقل.
- الأسعار بالجنيه المصري للجرام الخام **بدون مصنعية**، والجنيه الذهب بالقطعة (8 جرامات عيار 21).
- في الأرشيف `open`/`high`/`low`/`close` أسعار شراء، و`close_sell` سعر البيع عند الإغلاق.
- عيار 21 هو العيار المرجعي في مصر. في الأرشيف الأعيرة الأخرى = عيار 21 × العيار ÷ 21 (بعلامة عشرية قبل 2023)،
  ومنذ 3 نوفمبر 2026 إغلاق كل عيار هو سعره المنشور من سوق الذهب، والحقل `other_karats` يقول أيهما.
- التواريخ بتوقيت القاهرة (`YYYY-MM-DD`)، والأوقات UTC. الحقل الذي لا قيمة له يأتي `null` ولا يختفي.
- إن كان `checked_at` أقدم من 5 دقائق خلال ساعات السوق (من 11 صباحاً حتى منتصف الليل) فالسعر متأخر.
- كيف نجمع الأسعار ونراجعها: https://gramaty.app/methodology

## أكثر من الواجهة: صفحات جراماتي وتطبيقها

الواجهة تعطيك الأرقام. وكل ملف فيه رابط صفحته على gramaty.app (`canonical_page`، و`page_url` لكل يوم وشهر)، وفيها ما
**ليس** في الملفات:

- **صفحة كل يوم** في [الأرشيف](https://gramaty.app/prices/archive): نفس التاريخ في كل سنة منذ 2016، والأسبوع والشهر والسنة حوله.
- [الأرقام القياسية](https://gramaty.app/prices/records) و[سعر إغلاق أمس](https://gramaty.app/prices/yesterday).
- [حاسبة الذهب بالمصنعية](https://gramaty.app/calculator) و[نصاب الزكاة وحاسبتها](https://gramaty.app/zakat).
- **[استوديو جراماتي](https://studio.gramaty.app)** للصحفيين والباحثين بلا برمجة: قارن السعر بين أي تاريخين منذ 2016، واصنع
  صور رسم بياني لخبرك، وانسخ جداول وجمل استشهاد جاهزة. على كل صورة وجدول المصدر ورابط صفحته.
- **تطبيق جراماتي** على أندرويد، مجاني بلا حساب ولا إعلانات: يقيّم ذهبك بسعر البيع اليوم، ويحسب ربحك بعد المصنعية
  وزكاتك. [حمّله من Google Play](https://play.google.com/store/apps/details?id=app.gramaty&referrer=utm_source%3Dgithub%26utm_medium%3Dapi-repo).

## للذكاء الاصطناعي

- **MCP** (Claude Desktop وClaude Code وCursor وغيرها): الخادم المحلي في [`mcp/`](mcp/)، ملف واحد بلا مفتاح.
- **ChatGPT Actions** وأي أداة OpenAPI: استورد `https://api.gramaty.app/openapi.json`، وكل مسار عليه وصف.
- **[`llms.txt`](https://api.gramaty.app/llms.txt)** للواجهة، و[gramaty.app/llms.txt](https://gramaty.app/llms.txt) للموقع.
- ومن فضلك احفظ ذكر المصدر: «جراماتي (gramaty.app)» مع رابط الصفحة الذي يأتي في كل إجابة.

## الاستشهاد بجراماتي

اذكر الرقم بتاريخه، واربط **الصفحة** (لا ملف JSON):

> سعر جرام الذهب عيار 21 في مصر يوم 14 ديسمبر 2026: 5,850 جنيه للشراء عند الإغلاق، وفق أرشيف جراماتي
> (https://gramaty.app/prices/archive/2026/12/14).

## الاستخدام العادل

لا حدود ولا مفتاح ولا حد يومي. اعتمد على الواجهة مباشرة في موقعك أو مدونتك أو تطبيقك:

1. **الأرشيف:** اطلب ملفاته مباشرة كلما احتجتها، فلا داعي للاحتفاظ بنسخة عندك. روابطها ثابتة، والملف الذي اكتمل
   يُحفظ في الكاش سنة فيصلك بسرعة في كل مرة.
2. **السعر الحي:** من صفحة في المتصفح اطلب `latest.json` مباشرة (CORS مفتوح). ومن خادمك لا تطلبه أكثر من مرة في
   الدقيقة؛ السعر لا يتغيّر أسرع من ذلك.
3. ضع اسم برنامجك في `User-Agent`، فنستطيع مراسلتك قبل أي تغيير.

## وعد الثبات

`v1` ثابت: لن يُحذف منه حقل، ولن يتغيّر اسم حقل أو معناه؛ قد تُضاف حقول جديدة فقط. أي تغيير يكسر الشكل يصدر في
`/v2` بجانب `/v1`، ويبقى `/v1` يعمل **سنة على الأقل** بعد الإعلان. التفاصيل في [`CHANGELOG.md`](CHANGELOG.md). حالة الخدمة الآن: [status.gramaty.app](https://status.gramaty.app).

## الرخصة

- **البيانات** (الأسعار والأرشيف): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ar) بشرط ذكر «جراماتي (gramaty.app)».
- **الكود في هذا المستودع** (الأمثلة وخادم MCP والإضافة): [MIT](LICENSE).

الأسعار استرشادية لسوق الذهب في مصر، وليست سعر محل بعينه ولا نصيحة بيع أو شراء.

</div>
