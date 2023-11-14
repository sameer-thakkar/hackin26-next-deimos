import { COUNTRY_CODES } from 'Components/common/vouchers/voucher/interface';

import { HEADOUT_HELP_NUMBERS } from 'Constants/constants';

import { HelpNumbersParagraph } from './style';

export default function HelpNumbers({ experienceCountry, cardCountry }: any) {
	const isAUS =
		experienceCountry == COUNTRY_CODES.AUS ||
		cardCountry == COUNTRY_CODES.AUS;
	const isUAE =
		experienceCountry == COUNTRY_CODES.UAE ||
		cardCountry == COUNTRY_CODES.UAE;
	const isFR =
		experienceCountry == COUNTRY_CODES.FRANCE ||
		cardCountry == COUNTRY_CODES.FRANCE;
	const isES =
		experienceCountry == COUNTRY_CODES.SPAIN ||
		cardCountry == COUNTRY_CODES.SPAIN;
	const isSG =
		experienceCountry == COUNTRY_CODES.SINGAPORE ||
		cardCountry == COUNTRY_CODES.SINGAPORE;
	const isMY =
		experienceCountry == COUNTRY_CODES.MALAYSIA ||
		cardCountry == COUNTRY_CODES.MALAYSIA;
	const isPL =
		experienceCountry == COUNTRY_CODES.POLAND ||
		cardCountry == COUNTRY_CODES.POLAND;
	const isIT =
		experienceCountry == COUNTRY_CODES.ITALY ||
		cardCountry == COUNTRY_CODES.ITALY;
	const isPT =
		experienceCountry == COUNTRY_CODES.PORTUGAL ||
		cardCountry == COUNTRY_CODES.PORTUGAL;
	const isUK =
		experienceCountry == COUNTRY_CODES.UK ||
		cardCountry == COUNTRY_CODES.UK ||
		(!isAUS && !isUAE && !isFR && !isES);

	return (
		<div>
			{isAUS && (
				<HelpNumbersParagraph>
					Australia{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.AUS}`}
					>
						{HEADOUT_HELP_NUMBERS.AUS}
					</a>
				</HelpNumbersParagraph>
			)}
			{isUAE && (
				<HelpNumbersParagraph>
					UAE{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.UAE}`}
					>
						{HEADOUT_HELP_NUMBERS.UAE}
					</a>
				</HelpNumbersParagraph>
			)}
			{isES && (
				<HelpNumbersParagraph>
					Spain{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.ES}`}
					>
						{HEADOUT_HELP_NUMBERS.ES}
					</a>
				</HelpNumbersParagraph>
			)}
			{isSG && (
				<HelpNumbersParagraph>
					Singapore{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.SG}`}
					>
						{HEADOUT_HELP_NUMBERS.SG}
					</a>
				</HelpNumbersParagraph>
			)}
			{isMY && (
				<HelpNumbersParagraph>
					Malaysia{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.MY}`}
					>
						{HEADOUT_HELP_NUMBERS.MY}
					</a>
				</HelpNumbersParagraph>
			)}
			{isPL && (
				<HelpNumbersParagraph>
					Poland{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.PL}`}
					>
						{HEADOUT_HELP_NUMBERS.PL}
					</a>
				</HelpNumbersParagraph>
			)}
			{isFR && (
				<HelpNumbersParagraph>
					France{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.FR}`}
					>
						{HEADOUT_HELP_NUMBERS.FR}
					</a>
				</HelpNumbersParagraph>
			)}
			{isUK && (
				<HelpNumbersParagraph>
					United Kingdom{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.UK}`}
					>
						{HEADOUT_HELP_NUMBERS.UK}
					</a>
				</HelpNumbersParagraph>
			)}
			{isIT && (
				<HelpNumbersParagraph>
					Italy{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.IT}`}
					>
						{HEADOUT_HELP_NUMBERS.IT}
					</a>
				</HelpNumbersParagraph>
			)}
			{isPT && (
				<HelpNumbersParagraph>
					Portugal{' '}
					<a
						className='helpPageLink'
						href={`tel:${HEADOUT_HELP_NUMBERS.PT}`}
					>
						{HEADOUT_HELP_NUMBERS.PT}
					</a>
				</HelpNumbersParagraph>
			)}
			<HelpNumbersParagraph>
				United States{' '}
				<a
					className='helpPageLink'
					href={`tel:${HEADOUT_HELP_NUMBERS.USA}`}
				>
					{HEADOUT_HELP_NUMBERS.USA}
				</a>
			</HelpNumbersParagraph>
		</div>
	);
}
