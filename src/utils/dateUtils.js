import dateFormat from 'dateformat';

import dayjs from 'Utils/dayjsUtil';

import { strings } from 'Constants/strings';

/**
 * Converts the given date to format provided
 * @param date jsDate or any date string that can be parsed by Date.parse() in javascript
 * @param formatAsString reference: https://github.com/felixge/node-dateformat
 * @param timeZone City Timezone, pass 'true' for UTC
 */
export const format = (date, formatAsString, timeZone) => {
	return dateFormat(date, formatAsString, timeZone);
};

/**
 * Converts the given date to format provided
 * @param timeAsString in HH:MM:SS format
 * @param formatAsString reference: https://github.com/felixge/node-dateformat
 */
export const formatTime = (timeAsString, formatAsString = 'h:MM TT') => {
	const dateAsString = format(new Date(), 'yyyy-mm-dd');
	const jsDate = localDateTimetoJSDate(dateAsString, timeAsString);
	return format(jsDate, formatAsString);
};

export const formatDurationToHoursMinutes = durationInMillis => {
	const duration = dayjs.duration(durationInMillis);
	const days = duration.days();
	let hours = duration.hours();
	const minutes = duration.minutes();
	let res = '';
	if (hours + days * 24 <= 48) {
		hours += days * 24;
	} else {
		res = `${days} days`;
	}

	if (hours > 0) {
		res = `${res} ${hours}${
			hours > 1
				? strings.BOOKING_PAGE_TIME.HOURS
				: strings.BOOKING_PAGE_TIME.HOUR
		}`;
	}

	if (minutes > 0) {
		res = `${res} ${minutes}${
			minutes > 1
				? strings.BOOKING_PAGE_TIME.MINUTES
				: strings.BOOKING_PAGE_TIME.MINUTE
		}`;
	}

	return res.trim();
};

export const formatDateToYYYYMMDD = myDate => {
	return `${myDate.getFullYear()}-${`0${myDate.getMonth() + 1}`.slice(
		-2,
	)}-${`0${myDate.getDate()}`.slice(-2)}`;
};

export const getHumanReadableDate = formattedDate => {
	return dayjs(formattedDate, 'YYYY-MM-DD').format('Do MMM');
};

export const getDayJSLocaleAndHumanReadableDate = (formattedDate, lang) => {
	dayjs.locale(lang);
	return getHumanReadableDate(formattedDate);
};

export const getHumanReadableTime = formattedTime => {
	return dayjs(formattedTime, 'HH:mm:ss').format('LT');
};

export const getHumanReadableDateTime = inventory => {
	const humanReadableDate = getHumanReadableDate(inventory?.startDate);
	const humanReadableTime = getHumanReadableTime(inventory?.startTime);

	return `${humanReadableDate} at ${humanReadableTime}`;
};

export const localDateToJsDate = dateString => {
	if (!dateString) return '';
	return dayjs(dateString, 'YYYY-MM-DD').toDate();
};

export const localDateTimetoJSDate = (dateString, timeString) => {
	if (!timeString) {
		return dayjs(`${dateString}`, 'YYYY-MM-DD');
	}

	return dayjs(
		`${dateString} ${timeString ?? ''}`,
		'YYYY-MM-DD HH:mm:ss',
	).toDate();
};

export const localDateTimeToDayJSDate = (dateString, timeString) => {
	if (!timeString) {
		return dayjs(`${dateString}`, 'YYYY-MM-DD');
	}

	return dayjs(`${dateString} ${timeString ?? ''}`, 'YYYY-MM-DD HH:mm:ss');
};

export const formatUsingDayJS = (date, formatString) => {
	return dayjs(date).format(formatString).toString().replace('.', '');
};

export const addDay = (date, nDaysToAdd) => {
	return dayjs(date).add(nDaysToAdd, 'days').toDate();
};

export const timeComparator = (a, b) => {
	return dayjs(a.key, 'H:m:s').unix() - dayjs(b.key, 'H:m:s').unix();
};

export const getLocalTimezoneSuffix = () => {
	const timezoneAndDateString = dayjs()
		.tz(dayjs.tz.guess())
		.format('DD/MM/YYYY z');
	const timezoneSuffix = timezoneAndDateString.split(' ')[1];
	const finalSuffix = isNaN(parseInt(timezoneSuffix, 0))
		? timezoneSuffix
		: `UTC${dayjs().format('Z')}`;
	return ` (${finalSuffix})`;
};

export const getLocalTimezone = () => {
	return dayjs.tz.guess();
};

export const nextDateFormatted = (dateString, format = 'YYYY-MM-DD') => {
	const dateDayJS = dayjs(dateString, 'YYYY-MM-DD');
	const nextDayDayJS = dateDayJS.add(1, 'days');
	return nextDayDayJS.format(format);
};

export const formatInMonthTitleFormat = date => dayjs(date).format('MMMM YYYY');

export const formatToInventoryTime = time =>
	dayjs(time, 'HH:mm').format('HH:mm:ss');

export const getLastAndFirstDayOfMonthAndYear = (year, month, isLastDayDate) =>
	dayjs(
		new Date(
			year,
			isLastDayDate ? month : month - 1,
			isLastDayDate ? 0 : 1,
		),
	).format('YYYY-MM-DD');

export const computeDaysTillExperience = (experienceDate, timeZone) =>
	dayjs(experienceDate).diff(dayjs().tz(timeZone), 'days');

export const computeDaysTillExperienceWithTime = ({
	experienceDate,
	experienceTime,
	timeZone,
}) =>
	dayjs(`${experienceDate} ${experienceTime}`).diff(
		dayjs().tz(timeZone),
		'days',
	);

export const getDurationInHours = duration => Math.round(duration / 60);

export const getDurationInDays = duration => Math.round(duration / 1440);

export const toLocalDateTime = (dateStr, timeStr, originalTimezone) => {
	const dateObj = dayjs(`${dateStr} ${timeStr}`).tz(originalTimezone).local();
	return {
		date: dateObj.format('YYYY-MM-DD'),
		time: dateObj.format('HH:mm:ss'),
	};
};

export const datetimeStrToTimezone = ({
	dateStr,
	timeStr,
	targetTimezone,
	originalTimezone,
}) => {
	const dateObj = dayjs(`${dateStr} ${timeStr}`)
		.tz(originalTimezone)
		.tz(targetTimezone);
	return {
		date: dateObj.format('YYYY-MM-DD'),
		time: dateObj.format('HH:mm:ss'),
	};
};

export const getDateAfterXDays = days => {
	return format(dayjs().add(days, 'days'), 'mmmm d, yyyy');
};

export const getCancellationDayAndTime = ({
	selectedDate,
	selectedTime,
	durationInHours,
}) => {
	const cancellationDateTimeObj = localDateTimeToDayJSDate(
		selectedDate,
		selectedTime,
	).subtract({
		hours: durationInHours,
	});
	return {
		date: cancellationDateTimeObj.format('D'),
		time: cancellationDateTimeObj.format('LT'),
		month: cancellationDateTimeObj.format('MMMM'),
		year: cancellationDateTimeObj.format('YYYY'),
	};
};

export const experienceDateTimeToUTC = ({
	dateStr,
	timeStr,
	targetTimezone,
	originalTimezone,
}) => {
	const UTCDayJSObj = dayjs(`${dateStr} ${timeStr}`)
		.tz(originalTimezone)
		.tz(targetTimezone);
	return UTCDayJSObj.format();
};

/**
 * Converts the given time - HH:MM:SS to localised time - HH:MM
 * @param {string} timeAsString in HH:MM:SS format
 * @param {string} [locale] locale/lang - en, fr, it, de, etc.
 */
export const formatTimeLocalised = (timeAsString, locale) => {
	const localLocale = dayjs(timeAsString, 'hh:mm:ss');
	if (locale) {
		localLocale.locale(locale);
	}
	return localLocale.format('LT');
};

export const formatToDay = dayJSDate =>
	dayJSDate.format('ddd').replace('.', '');

/* If the first available date is today or tomorrow, replace day with it
 * */
export const getDayName = dayJSDate => {
	const today = dayjs().startOf('day');
	const tomorrow = today.clone().add(1, 'days').startOf('day');
	if (dayJSDate.isSame(today, 'd')) {
		return strings.VPDB_TODAY;
	}
	if (dayJSDate.isSame(tomorrow, 'd')) {
		return strings.VPDB_TOM;
	}
	return formatToDay(dayJSDate);
};

export const checkIfDateInBetweenDateRange = ({ date, startDate, endDate }) => {
	return dayjs(date).isBetween(dayjs(startDate), dayjs(endDate));
};

export const sortDateArray = dates =>
	dates.sort((a, b) => new Date(a) - new Date(b));

export const isDateValid = date => dayjs(date).isValid();

const getPaddedNumber = value => (value < 10 ? `0${value}` : value);

export const getHumanReadableDuration = durationInMilliseconds => {
	const durationInSeconds = Math.floor(durationInMilliseconds / 1000);
	const hours = Math.floor(durationInSeconds / 3600);
	const minutes = Math.floor(durationInSeconds / 60) % 60;
	const seconds = durationInSeconds % 60;
	return durationInSeconds > 3600
		? `${getPaddedNumber(hours)}:${getPaddedNumber(
				minutes,
		  )}:${getPaddedNumber(seconds)}`
		: `${getPaddedNumber(minutes)}:${getPaddedNumber(seconds)}`;
};

export const calculateTimeLeft = expiryTimeDateObject => {
	let currentTime = new Date();
	return (
		Math.floor(
			(expiryTimeDateObject.valueOf() - currentTime.valueOf()) / 1000,
		) * 1000
	);
};

export const getCurrentDateInTimezone = targetTimezone =>
	dayjs().tz(targetTimezone);

export default dayjs;
