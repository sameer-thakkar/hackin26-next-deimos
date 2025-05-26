import type { ReactNode } from 'react';
import { useState } from 'react';

import { NewLH1 } from 'Components/common/localizedTags/localizedHeading1';

import { VoucherFooterSection } from './styles';

const VoucherSection = ({
	children,
	title,
	headingTestId,
	contentTestId,
}: {
	children: ReactNode;
	title: string;
	headingTestId: string;
	contentTestId: string;
}) => {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<div>
			<hr className='my-24' />
			<VoucherFooterSection
				onClick={() => setIsOpen(prev => !prev)}
				open
				data-testid='qaid-voucher-footer-section'
			>
				<summary className='flex-row mb-20' data-testid='qaid-summary'>
					<div>
						<NewLH1
							data-testid={headingTestId}
							textStyle='Semantics/Heading/Medium'
							color='semantic.text.grey.1'
						>
							{title}
						</NewLH1>
					</div>
					<div
						className={`arrow-icon ${isOpen ? 'rotate' : ''}`}
						data-testid='qaid-arrow-icon'
					>
						<svg
							width='16'
							height='11'
							viewBox='0 0 20 11'
							fill='none'
							xmlns='http://www.w3.org/2000/svg'
						>
							<path
								d='M1 1L10.3333 9L19 1'
								stroke='#444'
								strokeWidth='2'
							></path>
						</svg>
					</div>
				</summary>
				<div
					className='redemption-instruction'
					data-testid={contentTestId}
				>
					{children}
				</div>
			</VoucherFooterSection>
		</div>
	);
};

export default VoucherSection;
