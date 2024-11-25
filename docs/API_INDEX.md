# API Index - Headout.com

This page will document the crucial screens in Headout and which APIs are used to render those screens. The intention of this page is to serve as a guide for new joiners and for tech-on-call.

# Global Home Page

Page URL: [headout.com](http://headout.com/)

![image](https://github.com/user-attachments/assets/2ded44e6-2fb4-49a5-bc8b-b9d460442500)

1. The logo comes from the domain API - although the default logo is hard-coded for headout.com.
    1. Request: https://api.headout.com/api/domain/
2. The currency list is powered using the currency list API
    1. Request: https://api.headout.com/api/v1/currency/list
3. The language list uses the language list API:
    1. Request: https://api.headout.com/api/v1/language/list
4. We use search api for searching:
    1. Request for universal search: https://search.headout.com/api/v3/search/
    2. Request for nearby cities: https:///api/v3/search/nearby-cities/
5. The city carousel is rendered using the city list API - we show only the cities which are marked as `discoverable` in the data.
    1. Request: https://api.headout.com/api/v2/city/list
6. The # of guests served is fetched using the guest-count API
    1. Request: https://headout.com/api/v1/guest-count

![image](https://github.com/user-attachments/assets/43f3e694-27dd-4d92-ad49-57816994a011)

1. The top recommendations section is rendered using the **product list by tag** API:
    1. Request:https://api.headout.com/api/v6/tour-groups/list-by/tag/GLOBAL-HEADOUT-PICKS?sort-type=GLOBAL-HEADOUT-PICKS&limit=24&language=en&use-seatmap-prices=false
    2. `GLOBAL-HEADOUT-PICKS` is passed as the tag to the API.
    3. Language should be passed as per the selected language by the user.
2. The top things to do worldwide section uses the top collection API:
    1. Request: https://api.headout.com/api/v1/collection/top/list?&language=en&limit=20
    1. Language should be passed as per the selected language by the user.
    1. We pass 20 as the limit although the carousel shows only 10 collections.
3. The partner's section is hard coded.

![image](https://github.com/user-attachments/assets/9c8944bf-6eef-449f-b01d-87714788c10c)

1. Similar to the [`Top things to do Worldwide`](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21) carousel section, the collections section in the dropdown uses the same top collections API. A maximum of `15` collections are shown here.
2. `Browse By Themes` section and the category sections in the API are rendered using the category API.
    1. Request: https://api.headout.com/api/v2/category?include-unavailable=true&include-hidden=true&language=en
    2. No `city` param is passed in the case of the homepage.
    3. `include-unavailabe` should be passed as `true` on the web.
    4. TODO: @Arpit Jain to confirm if `include-hidden` is required on apps as well.

# City Home Page

Page URL: https://www.headout.com/things-to-do-city-dubai/

![image](https://github.com/user-attachments/assets/dc0fcb38-84c6-4d04-8868-2b2ec9918789)

1. The banner section is served using the v2 banners API:
    1. Request: https://api.headout.com/api/v2/banners?resource-type=HO_CITY_BANNER&city=LONDON&platform=DESKTOP
    2. `city` takes in `cityCode` as the value.
    3. `platform`
        1. `DESKTOP` - dweb
        2. `MOBILE_WEB` - mweb
        3. TODO: param value for apps???
2. `Top experiences` section uses the list by city API:
    1. Request: https://api.headout.com/api/v6/tour-groups/list-by/city/LONDON?sort-type=RECOMMENDED&limit=12&language=en&use-seatmap-prices=false&include-unavailable=true
    2. `sort-type` is passed as `RECOMMENDED` to get the top experiences of the city.
3. `Top things to do <city>` section is again rendered using the top collections API:
    1. Request: https://api.headout.com/api/v1/collection/top/list?city=LONDON&language=en&limit=20
    2. `city` takes in the `cityCode` of the respective city.

![image](https://github.com/user-attachments/assets/1c2b31fe-13dd-4269-9d2d-c1ef402355a2)

1. The rest of the carousel sections are rendered using the category feed API.

    1. Request: https://api.headout.com/api/v2/city/LONDON/sections?&language=en&include-unavailable=1
    2. `include-unavailable` is passed as `1` for the `web`, not on `apps`

    ![image](https://github.com/user-attachments/assets/bc22c124-1c0e-4234-be7d-7c8dc80ae2e5)

1. `Must do things in <city>` uses the same [top collections API](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)
1. The blogs sections use the blog APIs (which in the BE implementation uses the WordPress APIs):
    1. Request: https://api.headout.com/api/v1/blog/posts?limit=8&offset=0&city=LONDON
    2. limit is currently set to `8`.
    3. offset is passed as `0` by default.
    4. The `cityCode` should be given as the value of `city` param.
1. `Browse By Themes` is rendered using the category API:
    1. Request: https://api.headout.com/api/v2/category?city=NEW_YORK&include-unavailable=true&include-hidden=true&language=en
    2. `cityCode` is passed as the value for `city` param
    3. The rest of the parameters are the same as [the section on the homepage](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21).

![image](https://github.com/user-attachments/assets/fac9ec5f-a8f6-440f-b0a4-00b717416a99)

1. The nearby cities section uses the city list API to render the section.
    1. Request: https://api.headout.com/api/v2/city/list/location?latitude=51.5074&longitude=0.1279
    2. `latitude` and `longitude` take in the respective values of the current city.

# Tours Page

Page URL: https://www.headout.com/tours/london

![image](https://github.com/user-attachments/assets/42a10273-dfca-4ff3-8790-df8227f43e50)

1. The `Top experiences` section uses the list-by city API.
    1. Request: https://api.headout.com/api/v6/tour-groups/list-by/city/LONDON?limit=12&offset=0&language=en&use-seatmap-prices=false&include-unavailable=true
2. Rest any other section should use the same APIs as the city homepage.

# Attractions Page

Page URL: https://www.headout.com/attractions/london/

![image](https://github.com/user-attachments/assets/52dda3f3-35be-4d62-bd25-c0e01ecb6d9b)

1. The list of collections is rendered using the top collections API
    1. Request: https://api.headout.com/api/v1/collection/top/list?city=LONDON&language=en&limit=100&include-child-collections=1

# Cities Page

Page URL: https://www.headout.com/cities/

![image](https://github.com/user-attachments/assets/2b981bab-e51d-4134-91fd-a49b4bc5b235)

The page uses the city list API and shows only the discoverable cities on the UI.

-   Request: https://api.headout.com/api/v2/city/list

# Category & Sub-Category pages

### **Global Category page**

Page URL: https://www.headout.com/tickets-glca-1/

![image](https://github.com/user-attachments/assets/860f2814-ae1e-4de1-a90a-5a19596bb6e4)

1. `Popular things to Do` section is rendered using the top collection API:
    1. Request: https://api.headout.com/api/v1/collection/top/list?&language=en&limit=10&categoryId=1
    2. `categoryId` is passed to get the list of collections
    3. No `city` param is passed in the API
2. `Top Experiences` section is rendered using the tour-groups list-by-category API.
    1. Request: https://api.headout.com/api/v6/tour-groups/list-by/category/1?categoryId=1&limit=12&language=en&use-seatmap-prices=false&include-unavailable=true
    2. `include-unavailable` is passed as true for SEO reasons.
    3. `limit` is initially passed as `12` as we want to show only 12 experiences beforehand but later on the client side user can request for more experiences.

![image](https://github.com/user-attachments/assets/dfd26814-27fc-4a56-a546-efaa2afe09c6)

-   `Browse By Themes` section uses the [same API as the homepage](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

### **Global Sub-Category page**

Page URL: https://www.headout.com/theme-parks-glsc-1001/

![image](https://github.com/user-attachments/assets/173d53ce-ced6-447c-832c-857bf67941e0)

1. `Popular things to Do` section is rendered using the top collection API:
    1. Request: https://api.headout.com/api/v1/collection/top/list?&language=en&limit=10&subCategoryId=1001
    2. `subCategoryId` is passed to get the list of collections
    3. No `city` param is passed in the API
2. `Top Experiences` section is rendered using the tour-groups list-by subcategory API.
    1. Request: https://api.headout.com/api/v6/tour-groups/list-by/sub-category/1001?subCategoryId=1001&limit=12&language=en&include-unavailable=true&use-seatmap-prices=1
    2. `include-unavailable` is passed as true for SEO reasons.
    3. `limit` is initially passed as `12` as we want to show only 12 experiences beforehand but later on the client side user can request for more experiences.

![image](https://github.com/user-attachments/assets/4c18a25a-8a70-4ff9-9736-753821d58b3b)

-   `Browse By Themes` section uses the [same API as the homepage](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

### **City Category page**

Page URL: https://www.headout.com/tickets-dubai-ca-1~6/

![image](https://github.com/user-attachments/assets/d44926e4-7706-4663-9b3f-d4e219634668)

1. `Popular things to Do` section is rendered using the top collection API:
    1. Request: https://api.headout.com/api/v1/collection/top/list?city=DUBAI&language=en&limit=10&categoryId=1
    2. `categoryId` is passed to get the list of collections.
    3. `city` param is passed to fetch the relevant collections only.
2. `Top Experiences` section is rendered using the tour-groups list-by-category API.
    1. Request: https://api.headout.com/api/v6/tour-groups/list-by/category/1?categoryId=1&city=DUBAI&limit=12&language=en&use-seatmap-prices=false&include-unavailable=true
    2. `include-unavailable` is passed as `true` for SEO reasons.
    3. `limit` is initially passed as `12` as we want to show only 12 experiences beforehand but later on the client side user can request more experiences.
    4. `city` param is passed to get the experiences under a respective city only.

![image](https://github.com/user-attachments/assets/144852ff-2af9-4387-8248-62d1ea92f945)

1. `Travel Guides and Tips` section is rendered using the blog API:
    1. Request: https://api.headout.com/api/v1/blog/posts?limit=8&offset=0&city=DUBAI&categoryId=2
    2. `city` takes in the `cityCode` of the current city.
2. `Browse By Themes` section uses the [same API as the city homepage.](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

![image](https://github.com/user-attachments/assets/2c805e29-8fe1-4764-b560-17be137526c6)

-   The nearby cities section on city category pages uses [the same API as the city page.](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

### **City Sub-Category page**

Page URL: https://www.headout.com/theme-parks-dubai-sc-1001~6/

![image](https://github.com/user-attachments/assets/df892da1-49a2-4c53-8709-0a2e88cf3123)

1. `Popular things to Do` section is rendered using the top collection API:

1. Request: https://api.headout.com/api/v1/collection/top/list?city=DUBAI&language=en&limit=10&subCategoryId=1010
1. `subCategoryId` is passed to get the list of collections
1. `city` param is passed to fetch the relevant collections only.
1. `Top Experiences` section is rendered using the tour-groups list-by subcategory API.
    1. Request: https://api.headout.com/api/v6/tour-groups/list-by/sub-category/1010?subCategoryId=1010&city=DUBAI&limit=12&language=en&include-unavailable=true&use-seatmap-prices=1
    2. `include-unavailable` is passed as true for SEO reasons.
    3. `limit` is initially passed as `12` as we want to show only 12 experiences beforehand but later on the client side user can request more experiences.
    4. `city` param is passed to get the experiences under a respective city only.

![image](https://github.com/user-attachments/assets/daf51e72-7c5c-4849-9465-a7cfc3f452f8)

1. `Travel Guides and Tips` section is rendered using the blog API:
    1. Request: https://api.headout.com/api/v1/blog/posts?limit=8&offset=0&city=DUBAI&subCategoryId=1012
    2. `city` takes in the `cityCode` of the current city.
2. `Browse By Themes` section uses the [same API as the city homepage.](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

![image](https://github.com/user-attachments/assets/48c8f987-59f0-4d62-be19-7e027aa24b1e)

1. TODO: LFC?
2. The nearby cities section on city category pages uses [the same API as the city page.](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

# Collection page

![image](https://github.com/user-attachments/assets/68201282-9221-4dcb-91ee-6ac83fc2d938)

Top half

![image](https://github.com/user-attachments/assets/4eef55c9-2fd1-4b96-887e-7720085e22e2)

Bottom half

Example Page URL: https://www.headout.com/dubai-safari-park-tickets-c-2858/

1. The top half is powered by Collection sections API
    1. Request: http://headout.com/api/v1/collection/2858/sections?include-unavailable=1&include-combos=1&include-carousel-sections=1
    2. `include-unavailable` is passed `1` in desktop and m-web but not in the app.
    3. `include-carousel-sections` should be passed `1` for all new versions to get the latest sections’ support.
2. The top things to do section (2nd image) is powered by Top Collections API
    1. Request: http://headout.com/api/v1/collection/top/list?city=DUBAI
3. Browse by Themes is powered by Category list API
4. The long-form content section after that is powered by Prismic
    1. TODO: to document API & specific like document id structure

# Product Page

Page URL: https://www.headout.com/empire-state-building-tickets/empire-state-building-observatory-tickets-e-593/

![image](https://github.com/user-attachments/assets/ed4aa1d6-68a1-47bb-8ccb-bd2d5dc68fcf)

1. Most of the product-related data on the page is powered by the tour-groups API.
    1. Request: https://api.headout.com/api/v6/tour-groups/598?fetch-collection-svg=false&fetch-all-listing-prices=1&language=en&use-seatmap-prices=false&include-unavailable=true
2. The calendar is rendered using the calendar API

    1. Request: https://api.headout.com/api/v7/tour-groups/598/calendar

![image](https://github.com/user-attachments/assets/fc8be858-8211-4ac2-b370-fad10e25a28f)

3. The similar products section is rendered using the similar-products API.
    1. Request: https://api.headout.com/api/v6/tour-groups/598/similar-products?itemCounts=6&language=en&use-seatmap-prices=true
4. `Browse By Themes` section uses the [same API as the city homepage.](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)
5. The nearby cities section on city category pages uses [the same API as the city page.](https://www.notion.so/API-Index-Headout-com-2c3f482ce3b94427b877e4d78e50bc0a?pvs=21)

# Variant selection page

Checkout page

Order Summary page

Login page

# My Bookings page

![image](https://github.com/user-attachments/assets/4e7ddf24-4753-4755-8b87-d86961838023)

![image](https://github.com/user-attachments/assets/f5bee9d1-d6b9-4cde-8a47-78f58319d9a0)

Page URL - https://www.headout.com/profile/booking/

1. The entire section is powered by **`*/api/v2/vouchers*`**
    1. for upcoming bookings, we pass `*fromStartDateTime`\* parameter in api
    2. for past bookings (my history), `*toStartDateTime`\* parameter is sent
2. Cancelled Bookings are shown in My History section.
3. On clicking View Tickets for confirmed booking,
    1. on desktop, the headout voucher page is opened.
       Example url - https://www.headout.com/voucher/booking/{bookingId}/?secureBookingId={secureBookingId}
    2. on m-web and apps, clicking the CTA will open up m-tickets screen.
       url - https://www.headout.com/profile/booking/{bookingId}/?piid={secureItineraryId}

# Voucher (Mweb, apps)

Sample URL: [https://www.headout.com/profile/booking/{bookingId}/?piid={secureItineraryId}](https://www.headout.com/profile/booking/%7BbookingId%7D/?piid=%7BsecureItineraryId%7D)

![image](https://github.com/user-attachments/assets/34b306e4-f249-46e6-8296-974ce16e48d5)

![image](https://github.com/user-attachments/assets/f6cd64fa-8aa8-4da0-9b67-1696dde464e9)

Voucher or m-tickets, is powered by

`/api/v2/vouchers/${secureItineraryID}&language={langCode}`

Link to Contract: [Get by secure Itinerary id:](https://www.notion.so/Get-by-secure-Itinerary-id-e1cddbbc0f27411f8bfd05c9374e1489?pvs=21)

Different types of m-tickets include,

-   QR Code
-   Barcode
-   Vendor ID
-   Multi Ticket (mixture of any of the above)

1. m-tickets on m-web is directly powered by data from API calls.
2. On apps, m-tickets is **accessible offline.**
    1. Offline database used - Watermelon DB. We consider this DB as the source of truth in apps.
    2. Any error from database side on apps fallbacks to data fetching from API calls.

## Manage My Booking Page (aka Self Help Page)

TODO: @Rahul Halder @Neil Agarwal
