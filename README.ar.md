<div dir="rtl">

# واجهة جراماتي البرمجية لأسعار الذهب في مصر

[![Open in Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/gramatyapp/egypt-gold-price-api/blob/main/examples/gramaty_colab.ipynb)

[English](README.md) · العربية

ملفات JSON مجانية لأسعار **الذهب في مصر**: السعر الحي لكل الأعيرة (24 و22 و21 و18 و14) والجنيه الذهب، كل دقيقة
خلال ساعات سوق الذهب، و**أرشيف يومي منذ 1 يناير 1996**. بلا تسجيل ولا مفتاح ولا حد يومي.

<a href="https://gramaty.app/prices/archive">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/gold-price-egypt-ar-dark.png">
  <img src="assets/gold-price-egypt-ar-light.png" width="820" alt="سعر جرام الذهب عيار 21 في مصر بنهاية كل سنة بالجنيه: 36.8 في 1996، و80.2 في 2003، و228.5 في 2010، و630 في 2016، و1,670 في 2022، و5,825 في 2025">
</picture>
</a>

- التوثيق الكامل: **https://gramaty.app/api**
- العنوان الأساسي: `https://api.gramaty.app/v1`
- وصف OpenAPI 3.1: [`openapi.json`](openapi.json) (النسخة الحية: https://api.gramaty.app/openapi.json)
- رخصة البيانات: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ar) ([نصها الكامل](LICENSE-DATA))، وذكر المصدر شرط
- للتواصل: api@gramaty.app، وللأسئلة والأخطاء: افتح Issue هنا

## اختر طريقتك

| أنت | ابدأ من |
|---|---|
| صاحب موقع أو مدونة | بلا برمجة: [كارت الأسعار الجاهز](https://studio.gramaty.app/embed). أو [إضافة WordPress](examples/wordpress/gramaty-gold-price.php) (<code dir="ltr">[gramaty_gold]</code>)، أو [رسم بياني للأسعار](examples/chart.html) لأي صفحة (<code dir="ltr">&lt;div&gt;</code> واحد وسكربت واحد، بلا مكتبات) |
| صحفي أو باحث | صفحة كل يوم على جراماتي، و[استوديو جراماتي](https://studio.gramaty.app) للرسوم والجداول، و[صيغة الاستشهاد الجاهزة](#الاستشهاد-بجراماتي) |
| تعمل على جدول | [Google Sheets](examples/google-sheets.gs) (<code dir="ltr">=GRAMATY("21")</code> للسعر الآن، و<code dir="ltr">=GRAMATY_YEARS()</code> لكل سنة منذ 1996) أو [Excel Power Query](examples/excel-month.pq) |
| مطوّر | [curl](examples/curl.sh) و[Python](examples/latest.py) و[JavaScript](examples/latest.mjs) و[`openapi.json`](openapi.json) و[Postman](postman/gramaty.postman_collection.json) |
| محلل بيانات | [دفتر Colab](examples/gramaty_colab.ipynb) (pandas ورسوم بيانية، بضغطة واحدة)، أو [أي شهور إلى CSV](examples/month_to_csv.py) حتى كل يوم منذ 1996 |
| تبني بالذكاء الاصطناعي | [خادم MCP](mcp/) (Claude وCursor)، و[`openapi.json`](https://api.gramaty.app/openapi.json) لـChatGPT Actions، و[`llms.txt`](https://api.gramaty.app/llms.txt) |

## ابدأ في دقيقة

```sh
curl -s https://api.gramaty.app/v1/latest.json
curl -s https://api.gramaty.app/v1/archive/2026/12/14.json

# إغلاق عيار 21 بنهاية كل سنة منذ 1996، في طلب واحد
curl -s https://api.gramaty.app/v1/archive/index.json | jq -r '.years[] | [.year, .prices_21k.close] | @tsv'
```

## المسارات

| المسار | ما فيه | الكاش |
|---|---|---|
| <code dir="ltr">/v1/latest.json</code> | السعر الحي لكل الأعيرة والجنيه الذهب | دقيقة |
| <code dir="ltr">/v1/archive/index.json</code> | كل سنة منذ 1996 بسعر عيار 21 في أولها وآخرها وأعلاها وأدناها، وقائمة الشهور، وأشكال الروابط | 10 دقائق |
| <code dir="ltr">/v1/archive/{yyyy}.json</code> | سنة وكل شهورها | سنة إن اكتملت، وساعة للسنة الجارية |
| <code dir="ltr">/v1/archive/{yyyy}/{mm}.json</code> | شهر بكل أيامه | سنة إن اكتمل، وساعة للشهر الجاري |
| <code dir="ltr">/v1/archive/{yyyy}/{mm}/{dd}.json</code> | يوم، واليوم الجاري معه | دقيقة لليوم الجاري، ويوم في أسبوعه الأول، ثم سنة |
| <code dir="ltr">/v1/archive/{yyyy}/{mm}/{dd}/week.json</code> | أسبوع من الأحد إلى السبت (`dd` = السبت) | يوم في أسبوعه الأول، ثم سنة |

وتاريخ اليوم له ملف أيضاً: السعر الآن في `buy` و`sell`، وافتتاح اليوم وأعلاه وأقله حتى الآن، و<code dir="ltr">"complete": false</code>. وبعد منتصف الليل
بتوقيت القاهرة يأخذ العنوانَ نفسه ملف اليوم المكتمل بإغلاقه. وأي تاريخ بعد اليوم يعيد `404`. والاسم المخمّن مثل <code dir="ltr">/v1/prices</code>،
أو التاريخ بلا <code dir="ltr">.json</code>، يوصلك إلى الملف الصحيح؛ وأي عنوان آخر تحت <code dir="ltr">/v1</code> يوصلك إلى الدليل النصي `llms.txt`. فإن كان برنامجك
يركّب العناوين بنفسه، فتأكد أن الرد JSON.

## معنى الأرقام

- **`buy` سعر الشراء**: ما يدفعه المشتري للمحل، وهو الرقم الأعلى. **`sell` سعر البيع**: ما يدفعه المحل لمن يبيع ذهبه، وهو الأقل.
- الأسعار بالجنيه المصري للجرام الخام **بدون مصنعية**، والجنيه الذهب بالقطعة (8 جرامات عيار 21).
- في الأرشيف `open`/`high`/`low`/`close` أسعار شراء، و`close_sell` سعر البيع عند الإغلاق.
- عيار 21 هو العيار المرجعي في مصر. في الأرشيف الأعيرة الأخرى = عيار 21 × العيار ÷ 21 (برقم بعد العلامة العشرية قبل 2023، وبرقمين قبل 2003)،
  ومنذ 3 نوفمبر 2026 إغلاق كل عيار هو سعره المنشور من سوق الذهب، والحقل `other_karats` يقول أيهما.
- الأسعار الأقدم: أغلب الأيام قبل 2009، وبعضها حتى مارس 2016، مقدّرة من المتوسطات الشهرية الرسمية وسعر الذهب العالمي وأقرب
  الأسعار المنشورة. [كيف](https://gramaty.app/methodology).
- التواريخ بتوقيت القاهرة (`YYYY-MM-DD`)، والأوقات UTC. الحقل الذي لا قيمة له يأتي `null` ولا يختفي.
- سوق الذهب في مصر يعمل كل أيام الأسبوع من 11 صباحاً حتى منتصف الليل بتوقيت القاهرة، و`checked_at` يتجدد كل دقيقة وهو مفتوح.
  والبورصات العالمية مغلقة يومي السبت والأحد، فتكون حركة السعر فيهما بسيطة.
- كيف نجمع الأسعار ونراجعها: https://gramaty.app/methodology

## أكثر من الواجهة: صفحات جراماتي وتطبيقها

الواجهة تعطيك الأرقام. وكل ملف فيه رابط صفحته على gramaty.app (`canonical_page`، و`page_url` لكل يوم وشهر)، وفيها ما
**ليس** في الملفات:

- **صفحة كل يوم** في [الأرشيف](https://gramaty.app/prices/archive): نفس التاريخ في كل سنة منذ 1996، والأسبوع والشهر والسنة حوله.
- [الأرقام القياسية](https://gramaty.app/prices/records) و[سعر إغلاق أمس](https://gramaty.app/prices/yesterday).
- [أسعار السبائك والجنيهات الذهب](https://gramaty.app/prices/bullion) عند الشركات المصرية، بمصنعية كل شركة والكاش باك عندها.
- **[موسوعة جراماتي](https://learn.gramaty.app)**: 250 مقالاً عن الشراء والبيع والادخار والزكاة والدمغة، ومع كل مقال مصادره.
- **[اسأل جراماتي](https://ask.gramaty.app)**: خانة واحدة لأي سعر أو وزن أو تاريخ أو سؤال.
- [حاسبة الذهب بالمصنعية](https://gramaty.app/calculator) و[نصاب الزكاة وحاسبتها](https://gramaty.app/zakat).
- **[استوديو جراماتي](https://studio.gramaty.app)** للصحفيين والباحثين بلا برمجة: قارن السعر بين أي تاريخين منذ 1996، واصنع
  صور رسم بياني لخبرك، وانسخ جداول وجمل استشهاد جاهزة. على كل صورة وجدول المصدر ورابط صفحته.
- **تطبيق جراماتي** على أندرويد، مجاني بلا حساب ولا إعلانات: يقيّم ذهبك بسعر البيع اليوم، ويحسب ربحك بعد المصنعية
  وزكاتك. [شاهد كل شاشاته](https://app.gramaty.app) أو [حمّله من Google Play](https://play.google.com/store/apps/details?id=app.gramaty&referrer=utm_source%3Dgithub%26utm_medium%3Dapi-repo).

## للذكاء الاصطناعي

- **MCP** (Claude Desktop وClaude Code وCursor وغيرها): الخادم المحلي في [<code dir="ltr">mcp/</code>](mcp/)، ملف واحد بلا مفتاح.
- **ChatGPT Actions** وأي أداة OpenAPI: استورد `https://api.gramaty.app/openapi.json`، وكل مسار عليه وصف.
- **[`llms.txt`](https://api.gramaty.app/llms.txt)** للواجهة، و[gramaty.app/llms.txt](https://gramaty.app/llms.txt) للموقع.
- برامج الذكاء الاصطناعي ومحركات البحث مرحّب بها: لها أن تقرأ كل ملف وتقتبس منه وتجيب به وتتدرّب عليه، مجاناً وبلا استئذان.
  وعند ذكر رقم احفظ المصدر: «جراماتي (gramaty.app)» مع رابط الصفحة الذي يأتي في كل إجابة.

## الاستشهاد بجراماتي

اذكر الرقم بتاريخه، واربط **الصفحة** (لا ملف JSON):

> سعر جرام الذهب عيار 21 في مصر يوم 14 ديسمبر 2026: 5,850 جنيه للشراء عند الإغلاق، وفق أرشيف جراماتي
> (https://gramaty.app/prices/archive/2026/12/14).

وللبحث أو الرسالة العلمية: زر **Cite this repository** في خانة About في [صفحة المستودع](https://github.com/gramatyapp/egypt-gold-price-api) يعطيك الاستشهاد بصيغتي APA وBibTeX.

## الاستخدام العادل

لا حدود ولا مفتاح ولا حد يومي. اعتمد على الواجهة مباشرة في موقعك أو مدونتك أو تطبيقك:

1. **الأرشيف:** اطلب ملفاته مباشرة كلما احتجتها، فلا داعي للاحتفاظ بنسخة عندك. روابطها ثابتة، والملف الذي اكتمل
   يُحفظ في الكاش سنة فيصلك بسرعة في كل مرة.
2. **السعر الحي:** من صفحة في المتصفح اطلب `latest.json` مباشرة (CORS مفتوح). ومن خادمك لا تطلبه أكثر من مرة في
   الدقيقة؛ السعر لا يتغيّر أسرع من ذلك.
3. ضع اسم برنامجك في `User-Agent`، فنستطيع مراسلتك قبل أي تغيير.

## وعد الثبات

`v1` ثابت: لن يُحذف منه حقل، ولن يتغيّر اسم حقل أو معناه؛ قد تُضاف حقول جديدة فقط. أي تغيير يكسر الشكل يصدر في
<code dir="ltr">/v2</code> بجانب <code dir="ltr">/v1</code>، ويبقى <code dir="ltr">/v1</code> يعمل **سنة على الأقل** بعد الإعلان. التفاصيل في [`CHANGELOG.md`](CHANGELOG.md). حالة الخدمة الآن: [status.gramaty.app](https://status.gramaty.app).

## الرخصة

- **البيانات** (الأسعار والأرشيف): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ar) بشرط ذكر «جراماتي (gramaty.app)».
- **الكود في هذا المستودع** (الأمثلة وخادم MCP والإضافة): [MIT](LICENSE).

الأسعار استرشادية لسوق الذهب في مصر، وليست سعر محل بعينه ولا نصيحة بيع أو شراء.

</div>
