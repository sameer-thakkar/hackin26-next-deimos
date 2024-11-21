import { css } from '@headout/pixie/css';

export const loginModalWrapper = css({
	'& .core-modal-container': {
		background: 'rgba(0, 0, 0, 0.4)',
		cursor: 'pointer',

		'& .core-modal-content': {
			minWidth: 'auto',
			minHeight: 'auto',
			padding: '1.5rem',
			borderRadius: '0.5rem',
			cursor: 'initial',

			'& .login-modal': {
				width: '25.5rem',
				display: 'grid',
				gridTemplate:
					"'title close' 'subtitle close' 'oauth-login oauth-login' 'divider divider' 'email-login email-login' / auto min-content",

				'& .login-modal-exit': {
					gridArea: 'close',
					cursor: 'pointer',

					'& svg': {
						height: '1rem',
						width: '1rem',
					},
				},

				'& .login-modal-title': {
					gridArea: 'title',
					color: 'semantic.text.grey.2',
					textStyle: 'Semantics/Heading/Regular',
				},

				'& .email-sent-svg': {
					height: '2.5rem',
					width: '2.5rem',
					marginBottom: '0.625rem',
				},

				'& .login-modal-subtitle': {
					gridArea: 'subtitle',
					marginTop: '0.5rem',
					color: 'semantic.text.grey.1',
					textStyle: 'Semantics/Para/Regular',
				},

				'& .login-wrapper': {
					gridArea: 'oauth-login',
					marginTop: '1.5rem',
					display: 'grid',
				},

				'& .fb-login-button, .google-login-button': {
					height: '3rem',
				},

				'& .login-modal-divider': {
					gridArea: 'divider',
					margin: '2rem 0',
					color: 'semantic.text.grey.3',
					display: 'flex',
					alignItems: 'center',
					textTransform: 'uppercase',
					textStyle: 'Semantics/UI Label/Extra Small',

					'&:before, &:after': {
						content: '""',
						flexGrow: 1,
						background: 'core.grey.300',
						height: '1px',
					},

					'&:before': {
						margin: '0.125rem 0.3125rem 0 0',
					},

					'&:after': {
						margin: '0.125rem 0 0 0.3125rem',
					},
				},

				'& .email-login-box-wrapper': {
					gridArea: 'email-login',
				},
			},
		},
	},

	'&.expanded-modal': {
		'& . core-modal-content': {
			width: '100%',
			height: '85%',
			bottom: '0',
			position: 'fixed',

			'& .login-modal': {
				width: '100%',
				height: '100%',
				display: 'block',
				overflowY: 'hidden',

				'& .login-modal-exit': {
					display: 'flex',
					justifyContent: 'flex-end',
				},

				'& .email-login-box-wrapper': {
					display: 'grid',
					gridTemplateAreas: "'title' 'subtitle' 'field' 'cta'",
					gridTemplateRows: 'repeat(4, min-content)',
					height: '100%',
					padding: '0 0 1.25rem',

					'& h3': {
						gridArea: 'title',
					},

					'& .input-field-validated-wrapper': {
						gridArea: 'field',

						'& input': {
							padding: '0.625rem 0.3125rem',
						},
					},

					'& p': {
						gridArea: 'subtitle',
						fontSize: '0.75rem',
					},

					'& .send-email-button': {
						gridArea: 'cta',
						height: 'fit-content',
						alignSelf: 'end',
						border: 'none',
						padding: '0.625rem 0',

						'& span': {
							fontSize: '0.875rem',
							fontWeight: 'bold',
						},

						'&:focus': {
							outline: '0',
						},
					},
				},

				'& .email-sent-wrapper': {
					marginTop: '6.25rem',
				},

				'& .continue-browsing': {
					padding: '0.625rem',
					marginTop: '1.875rem',
					border: '1px solid',
					borderColor: 'core.primary.purps',
					borderRadius: '2px',
					background: 'none',

					'& span': {
						color: 'core.primary.purps',
						fontSize: '0.875rem',
						lineHeight: '0.875rem',
						fontWeight: 'bold',
					},
				},
			},
		},
	},
});
