import { COLORS } from '@headout/fresh-aer';

export const ICONS = {
	default: 'https://cdn-imgix-open.headout.com/itinerary/map/empty-pin.svg',
	start: 'https://cdn-imgix-open.headout.com/itinerary/map/start-pin.svg',
	end: 'https://cdn-imgix-open.headout.com/itinerary/map/end-pin.svg',
	passBy: 'https://cdn-imgix-open.headout.com/itinerary/map/pass-by-landmark.svg',
};

const getIconProps = (url: string, size = [45, 50], anchor = [22, 38]) => ({
	iconUrl: url,
	iconSize: size,
	iconAnchor: anchor,
	popupAnchor: [0, -30],
});

export const iconsSetup = {
	default: getIconProps(ICONS.default),
	start: getIconProps(ICONS.start),
	end: getIconProps(ICONS.end),
	passBy: getIconProps(ICONS.passBy, [20, 20], [10, 10]),
};

const NumberedMarkerSvg = `<svg width='33' height='39' viewBox='0 0 33 39' fill='none' xmlns='http://www.w3.org/2000/svg'>
<path d='M16.5 0.5C7.66348 0.5 0.5 7.66341 0.5 16.5C0.5 22.9222 4.28375 28.4607 9.74361 31.0078C11.7751 31.9555 13.6987 33.2639 14.7738 35.2309L16.1656 37.7775C16.3678 38.1474 16.8991 38.1475 17.1015 37.7776L18.579 35.0769C19.6285 33.1584 21.4882 31.8645 23.457 30.9125C28.8087 28.3244 32.5 22.8433 32.5 16.5C32.5 7.66341 25.3365 0.5 16.5 0.5Z' fill='#8000FF'/>
<path d='M1 16.5C1 7.93955 7.93962 1 16.5 1C25.0604 1 32 7.93955 32 16.5C32 22.6444 28.4249 27.9546 23.2393 30.4623C21.233 31.4326 19.2632 32.7843 18.1403 34.8369L16.6628 37.5377C16.6576 37.5473 16.6535 37.5497 16.6514 37.5509C16.6479 37.5529 16.6418 37.555 16.6336 37.555C16.6253 37.555 16.6192 37.5529 16.6157 37.5509C16.6137 37.5497 16.6096 37.5473 16.6043 37.5377L15.2125 34.9911C14.0623 32.8866 12.0248 31.5202 9.95499 30.5546C4.66462 28.0866 1 22.7207 1 16.5Z' stroke='black' strokeOpacity='0.2'/>
</svg>`;

export const NumberedMarkerIcon = ({ stopNumber }: any) => `
    <div style="position: relative;">
	${NumberedMarkerSvg}
      <p style="position: absolute; background:${COLORS.BACKGROUND.FLOATING_PURPS}; height: 26px; width: 26px; top: 3.5px; left: 3.5px; border-radius: 50%; margin: 0; display: flex; justify-content: center; align-items: center;">
      <span style="font-family: halyard-text, sans-serif; font-size: 14px; font-weight: 500; line-height:16px; color: ${COLORS.TEXT.PURPS_3}; margin-bottom: 2px;">${stopNumber}</span>
      </p>
      </div>
  `;
