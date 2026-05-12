import { Button, Text } from '@headout/eevee';

import Image from 'Components/common/image';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { FLEXI_CANCELLATION_SHIELD_SVG_URL } from '../constants';

import {
	boostersContainerStyles,
	buttonContainerStyles,
	cancellationInfoListStyles,
	cancellationLayoutStyle,
} from './style';
import { SparkGreenSVG, SupplySVG, ZeroQuestionsSVG } from './svgs';

type TFlexibleCancellationInfoProps = {
	isMobile: boolean;
	onRequestClose?: () => void;
};

export const FlexibleCancellationInfo = ({
	isMobile,
	onRequestClose,
}: TFlexibleCancellationInfoProps) => {
	const intl = useIntlAdapter();
	return (
		<div className={cancellationLayoutStyle}>
			<Image
				src={FLEXI_CANCELLATION_SHIELD_SVG_URL}
				alt='flexi-cancellation-shield'
				width={70}
				height={65.55}
			/>

			<Text textStyle={'heading.medium'}>
				{intl.t('FLEXIBLE_CANCELLATION.TITLE')}
			</Text>

			<div className={boostersContainerStyles}>
				<span>
					<SparkGreenSVG />
					<Text
						textStyle={'subheading.small'}
						color={'semantic.surface.dark.success.2'}
					>
						{intl.t('FLEXIBLE_CANCELLATION.FULL_REFUND')}
					</Text>
				</span>

				<span>
					<SupplySVG />
					<Text
						textStyle={'subheading.small'}
						color={'semantic.surface.dark.success.2'}
					>
						{intl.t('FLEXIBLE_CANCELLATION.INSTANT')}
					</Text>
				</span>

				<span>
					<ZeroQuestionsSVG />
					<Text
						textStyle={'subheading.small'}
						color={'semantic.surface.dark.success.2'}
					>
						{intl.t('FLEXIBLE_CANCELLATION.NO_QUESTIONS')}
					</Text>
				</span>
			</div>

			<Text
				textStyle={isMobile ? 'heading.small' : 'ui.label.large.heavy'}
				color={
					isMobile ? 'semantic.text.grey.1' : 'semantic.text.grey.2'
				}
				marginTop={'space.16'}
			>
				{intl.t('FLEXIBLE_CANCELLATION.TNC')}
			</Text>

			<ul className={cancellationInfoListStyles}>
				<li>{intl.t('FLEXIBLE_CANCELLATION.ELIGIBILITY')}</li>
				<li>{intl.t('FLEXIBLE_CANCELLATION.CANCELLATION_DEADLINE')}</li>
				<li>{intl.t('FLEXIBLE_CANCELLATION.REFUND_AMOUNT')}</li>
				<li>{intl.t('FLEXIBLE_CANCELLATION.NON_TRANSFERABLE')}</li>
				<li>{intl.t('FLEXIBLE_CANCELLATION.GUIDELINES')}</li>
			</ul>

			<div className={buttonContainerStyles}>
				<Button
					variant='primary'
					size='medium'
					as='button'
					primaryText={intl.t('OKAY')}
					btnType='black'
					onClick={onRequestClose}
				/>
			</div>
		</div>
	);
};
