import { CALENDAR } from 'Constants/constants';

const moment = require('moment-timezone');

async function getGoogleCalendarUrl(event) {
	let calendarUrl;
	calendarUrl = 'https://calendar.google.com/calendar/render';
	calendarUrl += '?action=TEMPLATE';
	calendarUrl += `&dates=${moment(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.format('YYYYMMDDTHHmmss')}`;
	calendarUrl += `/${moment(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.add(event.duration)
		.format('YYYYMMDDTHHmmss')}`;
	calendarUrl += `&location=${encodeURIComponent(event.location)}`;
	calendarUrl += `&text=${encodeURIComponent(event.title)}`;
	calendarUrl += `&details=${encodeURIComponent(event.description)}`;
	calendarUrl += `&ctz=${encodeURIComponent(event.timeZone)}`;
	return calendarUrl;
}
async function getOutlookCalendarUrl(event) {
	let calendarUrl = 'https://calendar.live.com/calendar/calendar.aspx?';
	calendarUrl += '&rru=addevent';
	calendarUrl += `&dtstart=${moment(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.clone()
		.tz('UTC')
		.format()}`;
	calendarUrl += `&dtend=${moment(`${event.startDate}T${event.startTime}Z`)
		.tz(event.timeZone)
		.add(event.duration)
		.clone()
		.tz('UTC')
		.format()}`;
	calendarUrl += `&location=${encodeURIComponent(event.location)}`;
	calendarUrl += `&summary==${encodeURIComponent(event.title)}`;
	return calendarUrl;
}
async function getDefaultCalendarUrl(event, isCrappyIE) {
	let calendarUrl = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'BEGIN:VEVENT',
		`URL:${document.URL}`,
		`DTSTART:${moment(`${event.startDate}T${event.startTime}Z`)
			.tz(event.timeZone)
			.clone()
			.tz('UTC')
			.format('YYYYMMDDTHHmmssZ')
			.replace('+00:00', 'Z')}`,
		`DTEND:${moment(`${event.startDate}T${event.startTime}Z`)
			.tz(event.timeZone)
			.add(event.duration)
			.clone()
			.tz('UTC')
			.format('YYYYMMDDTHHmmssZ')
			.replace('+00:00', 'Z')}`,
		`SUMMARY:${event.title}`,
		`DESCRIPTION:${event.description}`,
		`LOCATION:${event.location}`,
		'END:VEVENT',
		'END:VCALENDAR',
	].join('\n');

	if (!isCrappyIE) {
		calendarUrl = encodeURI(
			`data:text/calendar;charset=utf8,${calendarUrl}`,
		);
	}
	return calendarUrl;
}

async function buildCalendarUrl(event, type, isCrappyIE) {
	let calendarUrl = '';
	switch (type) {
		case CALENDAR.GOOGLE:
			await getGoogleCalendarUrl(event).then(response => {
				calendarUrl = response;
			});
			break;
		case CALENDAR.OUTLOOK:
			await getOutlookCalendarUrl(event).then(response => {
				calendarUrl = response;
			});
			break;
		default:
			await getDefaultCalendarUrl(event, isCrappyIE).then(response => {
				calendarUrl = response;
			});
	}
	return calendarUrl;
}

export default buildCalendarUrl;
