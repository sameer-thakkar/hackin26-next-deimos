import { memo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { HelpIcon } from 'Assets/svg/header/HelpIcon';
import { Arrow } from 'Assets/svg/homePage';

import { useScrolledThreshold } from 'Hooks/useScrolledThreshold';

import { strings } from 'Constants/strings';

import { HeaderWrapper } from './styles';

const CrossSellHeader: React.FC = memo(
	() => {
		const isScrolledUp = useScrolledThreshold(60);
		const router = useRouter();

		const goBack = () => {
			router.back();
		};

		return (
			<HeaderWrapper $scrolledUp={isScrolledUp}>
				<div className='left' onClick={goBack}>
					<button>
						<span className='icon-container'>
							<Arrow
								height={18}
								width={18}
								stroke={COLORS.GRAY.G2}
								pathStroke={COLORS.GRAY.G2}
							/>
						</span>
					</button>
				</div>
				<Conditional if={isScrolledUp}>
					<LP className='header-heading'>
						{strings.RECOMMENDATIONS_PAGE.ADD_MORE_EXPERIENCES}
					</LP>
				</Conditional>
				<div className='right'>
					<Link prefetch={false} href={'/help'} as={'/help'}>
						<HelpIcon
							height={20}
							width={20}
							stroke={COLORS.GRAY.G2}
							className='help-icon-mobile'
						/>
					</Link>
				</div>
			</HeaderWrapper>
		);
	},
	(_prevProps, _nextProps) => true,
);

CrossSellHeader.displayName = 'CrossSellHeader';

export { CrossSellHeader };
