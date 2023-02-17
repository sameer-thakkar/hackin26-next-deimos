import dateFormat from 'dateformat';
import moment from 'moment-timezone';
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
	const duration = moment.duration(durationInMillis);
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

export const getHHMM = time => {
	const cindex = time.indexOf(':');
	const hh = time.substring(0, cindex);
	const mm = time.substring(cindex + 1, cindex + 3);
	const diff = Number(hh) - 12;
	if (diff > 0) {
		return `${diff}.${mm} pm`;
	} else if (diff === 0) {
		return `${Number(hh)}.${mm} pm`;
	}
	return `${Number(hh)}.${mm} am`;
};

export const getHumanReadableDate = formattedDate => {
	return moment(formattedDate, 'YYYY-MM-DD').format('Do MMM');
};

export const getMomentLocaleAndHumanReadableDate = (formattedDate, lang) => {
	moment.locale(lang);
	return getHumanReadableDate(formattedDate);
};

export const getHumanReadableTime = formattedTime => {
	return moment(formattedTime, 'HH:mm:ss').format('LT');
};

export const getHumanReadableDateTime = inventory => {
	const humanReadableDate = getHumanReadableDate(inventory?.startDate);
	const humanReadableTime = getHumanReadableTime(inventory?.startTime);

	return `${humanReadableDate} at ${humanReadableTime}`;
};

export const localDateToJsDate = dateString => {
	if (!dateString) return '';
	return moment(dateString, 'YYYY-MM-DD').toDate();
};

export const localDateTimetoJSDate = (dateString, timeString) => {
	return moment(
		`${dateString} ${timeString}`,
		'YYYY-MM-DD HH:mm:ss',
	).toDate();
};

export const localDateTimetoMomentDate = (dateString, timeString) => {
	return moment(`${dateString} ${timeString}`, 'YYYY-MM-DD HH:mm:ss');
};

export const formatUsingMoment = (date, formatString) => {
	return moment(date).format(formatString).toString().replace('.', '');
};

export const isUpcoming = (date, time) => {
	const jsDate = localDateTimetoJSDate(date, time);
	const currentDate = new Date();
	return jsDate > currentDate;
};

export const addDay = (date, nDaysToAdd) => {
	return moment(date).add(nDaysToAdd, 'days').toDate();
};

export const timeComparator = (a, b) => {
	return moment(a.key, 'H:m:s').unix() - moment(b.key, 'H:m:s').unix();
};

export const getLocalTimezoneSuffix = () => {
	const timezoneSuffix = moment.tz(moment.tz.guess()).zoneAbbr();
	const finalSuffix = isNaN(parseInt(timezoneSuffix, 0))
		? timezoneSuffix
		: `UTC${moment().format('Z')}`;
	return ` (${finalSuffix})`;
};

export const getLocalTimezone = () => {
	return moment.tz.guess();
};

export const nextDateFormatted = (dateString, format = 'YYYY-MM-DD') => {
	const dateMoment = moment(dateString, 'YYYY-MM-DD');
	const nextDayMoment = dateMoment.add(1, 'days');
	return nextDayMoment.format(format);
};

export const formatInMonthTitleFormat = date =>
	moment(date).format('MMMM YYYY');

export const formatToInventoryTime = time =>
	moment(time, 'HH:mm').format('HH:mm:ss');

export const getLastAndFirstDayOfMonthAndYear = (year, month, isLastDayDate) =>
	moment(
		new Date(
			year,
			isLastDayDate ? month : month - 1,
			isLastDayDate ? 0 : 1,
		),
	).format('YYYY-MM-DD');

export const compareTime = (a, b, date) =>
	Date.parse(`${date} ${a}`) > Date.parse(`${date} ${b}`);

export const computeDaysTillExperience = (experienceDate, timeZone) =>
	moment(experienceDate).diff(moment().tz(timeZone), 'days');

export const computeDaysTillExperienceWithTime = ({
	experienceDate,
	experienceTime,
	timeZone,
}) =>
	moment(`${experienceDate} ${experienceTime}`).diff(
		moment().tz(timeZone),
		'days',
	);

export const getDurationInHours = duration => Math.round(duration / 60);

export const getDurationInDays = duration => Math.round(duration / 1440);

export const toLocalDateTime = (dateStr, timeStr, originalTimezone) => {
	const dateObj = moment
		.tz(`${dateStr} ${timeStr}`, originalTimezone)
		.local();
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
	const dateObj = moment
		.tz(`${dateStr} ${timeStr}`, originalTimezone)
		.tz(targetTimezone);
	return {
		date: dateObj.format('YYYY-MM-DD'),
		time: dateObj.format('HH:mm:ss'),
	};
};

export const getDateAfterXDays = days => {
	return format(moment().add(days, 'days'), 'mmmm d, yyyy');
};

export const isDateParamsWithinRange = (daysRange, dateString) => {
	const givenDateObj = moment(dateString, 'YYYY-MM-DD');
	const currentDay = moment().startOf('day');
	return moment.duration(givenDateObj.diff(currentDay)).asDays() >= daysRange;
};

export const getCancellationDayAndTime = ({
	selectedDate,
	selectedTime,
	durationInHours,
}) => {
	const cancellationDateTimeObj = localDateTimetoMomentDate(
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
	const UTCMomentObj = moment
		.tz(`${dateStr} ${timeStr}`, originalTimezone)
		.tz(targetTimezone);
	return UTCMomentObj.format();
};

/**
 * Converts the given time - HH:MM:SS to localised time - HH:MM
 * @param {string} timeAsString in HH:MM:SS format
 * @param {string} [locale] locale/lang - en, fr, it, de, etc.
 */
export const formatTimeLocalised = (timeAsString, locale) => {
	const localLocale = moment(timeAsString, 'hh:mm:ss');
	if (locale) {
		localLocale.locale(locale);
	}
	return localLocale.format('LT');
};

export const formatToDay = momentDate =>
	momentDate.format('ddd').replace('.', '');

/* If the first available date is today or tomorrow, replace day with it
 * */
export const getDayName = momentDate => {
	const today = moment().startOf('day');
	const tomorrow = today.clone().add(1, 'days').startOf('day');
	if (momentDate.isSame(today, 'd')) {
		return strings.VPDB_TODAY;
	}
	if (momentDate.isSame(tomorrow, 'd')) {
		return strings.VPDB_TOM;
	}
	return formatToDay(momentDate);
};

export const checkIfDateInBetweenDateRange = ({ date, startDate, endDate }) => {
	return moment(date).isBetween(moment(startDate), moment(endDate));
};

export const sortDateArray = dates =>
	dates.sort((a, b) => new Date(a) - new Date(b));

export const formatTimeToTwentyFourHoursFormat = time =>
	moment(time, 'h:mm A').format('HH:mm');

export const isDateValid = date => moment(date).isValid();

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
	moment().tz(targetTimezone);

export const getTomorrow = () => {
	const today = new Date();
	today.setHours(0);
	today.setMinutes(0);
	today.setSeconds(0);

	return today.setDate(today.getDate() + 1);
};
