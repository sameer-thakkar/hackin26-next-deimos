import React, { memo } from 'react';

import { Box } from '@headout/eevee';
import { Image } from '@headout/espeon/components/common/Image';
import { css } from '@headout/pixie/css';

interface IEmptyStateSectionProps {
	imgUrl: string;
	backgroundImgUrl: string;
}

export const EmptyStateIllustration = memo(
	(props: IEmptyStateSectionProps): JSX.Element => {
		const { imgUrl, backgroundImgUrl } = props;

		return (
			<Box
				height='100%'
				width='100%'
				display='flex'
				justifyContent='center'
				alignItems='center'
			>
				<Image
					url={backgroundImgUrl}
					alt=''
					className={css({
						position: 'absolute',
						left: '50%',
						top: '40%',
						transform: 'translate(min(-240px, -50%), -50%)',
						height: 'max(111px, calc(100vw/2.3)) !important',
						width: '100vw !important',
						minHeight: 240,

						'& > img': {
							minWidth: 550,
							aspectRatio: 2.3,
							objectFit: 'cover',
						},
					})}
				/>

				<Image
					url={imgUrl}
					alt=''
					height={180}
					width={300}
					className={css({
						width: 'min(calc(100vw - 80px), 300px)',
						maxWidth: 300,
						'&>img': {
							aspectRatio: 300 / 180,
							objectFit: 'contain',
						},
					})}
				/>
			</Box>
		);
	},
);
