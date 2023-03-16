import dayjs from 'dayjs';

import dayjsUTCPlugin from 'dayjs/plugin/utc';
import dayjsTimezonePlugin from 'dayjs/plugin/timezone';
import dayjsDurationPlugin from 'dayjs/plugin/duration';
import dayjsIsBetweenPlugin from 'dayjs/plugin/isBetween';
import dayjsLocaleDataPlugin from 'dayjs/plugin/localeData';
import dayjsLocalizedFormatPlugin from 'dayjs/plugin/localizedFormat';
import dayjsIsSameOrAfterPlugin from 'dayjs/plugin/isSameOrAfter';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import dayjsAdvancedFormatPlugin from 'dayjs/plugin/advancedFormat';

/**
 * Plugins to allow using dayjs time-zone, locale, UTC and duration methods
 */
dayjs.extend(dayjsUTCPlugin);
dayjs.extend(dayjsTimezonePlugin);
dayjs.extend(dayjsDurationPlugin);
dayjs.extend(dayjsIsBetweenPlugin);
dayjs.extend(dayjsLocaleDataPlugin);
dayjs.extend(dayjsLocalizedFormatPlugin);
dayjs.extend(dayjsIsSameOrAfterPlugin);
dayjs.extend(customParseFormat);
dayjs.extend(dayjsAdvancedFormatPlugin);

export default dayjs;
