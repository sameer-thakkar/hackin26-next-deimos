import {
	commonStyles,
	desktopStyles,
	mobileStyles,
} from 'Components/common/externalSeatmap/styles';
import { notify } from 'Components/common/notify';

import { getUniqueListBy } from 'Utils/arrayUtils';
import { getMicrosoftLCID } from 'Utils/localizationUtils';

import { MICROSOFT_LCID_MAP } from 'Constants/constants';
import { strings } from 'Constants/strings';

import fetchWrapper from './fetchWrapper';
import { getApiCDNBaseUrl } from './urlUtils';

export const getIframeStyles = (isMobile: boolean) => {
	if (isMobile) return commonStyles + mobileStyles;
	return commonStyles + desktopStyles;
};

export const fetchExternalSeatmap = async ({
	tourId,
	selectedDate,
	selectedTime,
}: {
	tourId: number;
	selectedDate: string;
	selectedTime: string;
}) => {
	const hostName = getApiCDNBaseUrl({});
	const url = `${hostName}/api/v1/seatmap-iframe/fetch-iframe`;

	try {
		const response = await fetchWrapper(url, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				tourId: tourId,
				date: selectedDate,
				time: selectedTime,
			}),
		});

		const data = await response.json();

		if (data?.iframeLink) return data?.iframeLink;
	} catch (err: any) {
		notify.show({
			text: strings.EXTERNAL_SEATMAP.FETCH_FAILED,
			type: 'error',
			timeout: 3000,
		});
	}
};

// type is any as the params are from external iframe
export const getTooltipHtml = (
	tooltip: any,
	priceValue: any,
	priceLevel: any,
) =>
	`<div class='sm-tooltip-tt-info'>
		<div class='sm-tooltip-tt-title'>${tooltip.Text}&nbsp;&nbsp;&nbsp;</div>
		<div class='margin-left-auto'>
			<span class='sm-tooltip-tt-price'>
				${priceValue.EndPrice}&nbsp;${priceLevel.Currency}
			</span>
		</div>
	</div>`;

// type is any as the params are from external iframe
export const getSeatHoverHtml = (color: any, prices: any, priceLevel: any) =>
	`	<div class='tooltipster-box'>
		<div class='tooltipster-content'>
			<div class='sm-tooltip theme-text-color'>
				<div class='sm-tooltip-pc-entry u-flex'>
					<div>
						<div
							class='sm-tooltip-square category-square'
							style='background-color: ${color}; '
						></div>
					</div>
					<div class='u-flex u-flex-column fullwidth'>
						<div class='sm-tooltip-tt-name'>${priceLevel.Text}</div>
						${prices}
					</div>
				</div>
			</div>
		</div>
	</div>`;

export const addSeatHover = (event: any, iframe: HTMLIFrameElement) => {
	const iframeDocument = iframe.contentDocument as Document;
	const iframeWindow = iframe.contentWindow as Window;

	const data = event.target['__data__'];
	const seatToHover = iframeDocument?.getElementById(
		'seat-hover-container',
	) as any;

	if (data && seatToHover) {
		seatToHover.style.display = 'block';
		seatToHover.style.position = 'absolute';

		const rect = event.target.getBoundingClientRect();

		seatToHover.style.top = `${rect.y + rect.height}px`;
		seatToHover.style.left = `${rect.x + rect.width}px`;

		let prices = '';

		const priceLevel = (
			iframeWindow as any
		).client.options.PriceLevels.filter(
			(x: any) => x?.PriceLevelID == data?.priceCategory?.id,
		)[0];

		const filteredPriceLevel = priceLevel?.Promotions.map(
			(item: any) => item.Holds,
		);

		if (filteredPriceLevel?.length) {
			filteredPriceLevel.forEach((item: any) => {
				const ticketTypes = getUniqueListBy(
					item
						.map((tooltip: any) => tooltip.TicketTypes)
						.reduce((a: any, b: any) => a.concat(b)),
					'TicketTypeID',
				);

				ticketTypes.forEach((tooltip: any) => {
					let priceValue = (
						iframeWindow as any
					).client.options.Prices.filter(
						(x: any) => x?.PriceID == tooltip?.PriceID,
					)[0];
					prices += getTooltipHtml(tooltip, priceValue, priceLevel);
				});

				seatToHover.innerHTML = getSeatHoverHtml(
					data.priceCategory.color,
					prices,
					priceLevel,
				);
			});
		}
	} else {
		hideSeatHover(iframeDocument);
	}
};

export const hideSeatHover = (iframeDoc: Document) => {
	let seatHoverContainer = iframeDoc.getElementById(
		'seat-hover-container',
	) as any;
	seatHoverContainer.innerHTML = '';
	seatHoverContainer.style.display = 'none';
};

export const changeSeatmapLanguage = (lang: string, iframeWindow: any) => {
	const langId = Object.keys(MICROSOFT_LCID_MAP).includes(lang)
		? getMicrosoftLCID(lang)
		: getMicrosoftLCID('es');

	if (langId) {
		iframeWindow.changeSeatmapLanguage(langId);
	}
};
