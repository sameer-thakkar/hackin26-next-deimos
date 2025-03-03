// eslint-disable-next-line no-restricted-imports
import styled from 'styled-components';

import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import DangerousHTML from 'Components/common/dangerousHTML';
import SlimModal, { ModalWrapper } from 'Components/desktop/genericSlimModal';

import { Close, FailedExclamation } from 'Assets/svg/rnpl';

import { useBodyScrollLock } from 'Hooks/useBodyScrollLock';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

const Layout = styled.div`
	${ModalWrapper} {
		background-color: ${colors.WHITE};
		padding: 32px;
	}
`;

export const ReserveNowPayLaterFailureModal = ({
	onClose,
}: {
	onClose: () => void;
}) => {
	useBodyScrollLock(true);
	return (
		<Layout>
			<SlimModal onClose={onClose} width='407px'>
				<div
					className={css({
						display: 'flex',
						flexDirection: 'column',
						gap: 'space.24',
						position: 'relative',
					})}
				>
					<div
						className={css({
							display: 'flex',
							flexDirection: 'column',
							gap: 'space.8',
							justifyContent: 'center',
						})}
					>
						<div className={css({ alignSelf: 'center' })}>
							<FailedExclamation />
						</div>
						<div
							className={css({
								display: 'flex',
								flexDirection: 'column',
								gap: 'space.4',
								alignItems: 'center',
							})}
						>
							<div
								className={css({
									textStyle: 'Semantics/Heading/Regular',
									color: 'rgba(34, 34, 34, 1)',
									textAlign: 'center',
								})}
							>
								{strings.RESERVE_NOW_PAY_LATER.UNAVAILABLE}
							</div>
							<div
								className={css({
									textStyle: 'Semantics/Para/Regular',
									color: 'rgba(68, 68, 68, 1)',
									textAlign: 'center',

									'& strong': {
										textStyle:
											'Semantics/Subheading/Regular',
									},
								})}
							>
								<DangerousHTML
									html={
										strings.RESERVE_NOW_PAY_LATER
											.UNAVAILABLE_DESC
									}
								/>
							</div>
						</div>
					</div>
					<Button
						as='button'
						size='medium'
						primaryText={strings.RESERVE_NOW_PAY_LATER.GOT_IT}
						variant='primary'
						state={'default'}
						btnType='black'
						onClick={onClose}
					/>
					<button
						onClick={onClose}
						className={css({
							position: 'absolute',
							right: '-space.16',
							top: '-space.16',
						})}
					>
						<Close />
					</button>
				</div>
			</SlimModal>
		</Layout>
	);
};
