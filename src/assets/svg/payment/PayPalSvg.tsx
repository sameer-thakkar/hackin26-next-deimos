import React from 'react';

export const PayPalSvg = (props: any) => (
	<svg
		viewBox='0 0 18 18'
		xmlns='http://www.w3.org/2000/svg'
		xmlnsXlink='http://www.w3.org/1999/xlink'
		{...props}
	>
		<rect width='18' height='18' fill='url(#paypalPattern)' />
		<defs>
			<pattern
				id='paypalPattern'
				patternContentUnits='objectBoundingBox'
				width='1'
				height='1'
			>
				<use xlinkHref='#paypal' transform='scale(0.03125)' />
			</pattern>
			<image
				id='paypal'
				width='32'
				height='32'
				xlinkHref='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAELUlEQVRYCe1WTWwbRRT+ZnbXXq8dJympSawEiN2kKYTSgmgjAggk1F7ggpBAkCIh9dJDT6UIVSAOPVRUvXBAcAAuAcEFJA49cEEckKpIIChSSLHsOD91GsfpkqSt7di7M2jW3WbX3l274oToSKv5e/PeN9/7mQXutf87A6QTAi7++Mvr0z+snuKsToPkw2Gl3N8rL48PazOTh1IX04ODmSB5sdcRgMMvfTgzk2WHwOrt9AGEAESCqvDq6deGLpw98+b7QYcCbyQOcs61QllKIkwBVW7/hSUgBFQJVc9+u/He+Y+/e/tfAcjlcsnVDfN+cBakx2OPA2YF57/JvaPrereHgLXUloH5xWLK4LICcLcOi2oKkIAPHOs3ye5sdnHUfXhnJu8MvUd/zhfHWkOFALVbgBkQEwKYpACyhmg0dstbO9AWwF/56/vctycAN0EqOsBMP72NdUFaNI4vL189xjk/QwhporEDAHNLlTEwh/9F3piGiM4G/UEQDAPoUnGOHng39P2lGoAPmsUDY4BzHl5Yqz0IOACIzGUCgHOtWe3tuWGA7B1hMKr4SE+c5JzvapYMBJDP5/tXdDPpBgCQIN/bFkwTiHeBHXyMol7DBpN7y3U8ZG/bfRsA19I1Joctuu0TorcKUkANEy6rGyBHnmfY3QcIMOAij1poCwSQyZdGWjJAUC9c4GVfGN7etuKDvHiEscNPUtSE6wniMDajCgrOe4hxYBbM5tbGWzJAGK9UGiCcKCgFtAjo6B7Gn5kAS6UaxkWwyiHsZ2t/EEJKdwXgyuLWGJgzczhAATrxBENUg9ijEjVNVZXQ2w0kEjD77qMWLsGE3UIRvNFjTP9szx29F5HWNuc8lHru3Fx+U0qJvLdazYA8nqobL7+gwBTudIATNzVMWCkrxnZTNRzgpd9/mxqfIIQ4UDUEfF1QKOiJa7qRhOQIE6E4sQsQ+b0tfBvQqAREYhg21ue/fkp71cu4OO3Q7la2slZMVQ1JdWUAJUBPrFGEnOKi7KoxINIFaHGr75PN0gk69+nM0d7Jfem073+BLwOLV9dHrbfdplm4PyQzdMcaNNsACEUPrf99XM18HlfIZpxvb40kujOPDyd/HRh4uvSJLefT+wLIFm487Doj0i8SAYtqkiswVQ1T0pWvLrzy7GmXfIcTXxdkV+qPNMqtiFNRfjnQFQXUsNsFRMKjPfRyh/ZaxHwBXL/JElaIEMn6xQKnEPQzRaauuGAGxhJxXx+3WGxa8E3D5eXlPQsLxX5J2nkKv5jV3/pMO3gcldvPO6FQKa/OHg3vTSeTS026O5r6xsDQ0FAWgPjutKnpn05Y1dxOc0lCwtSLqYH9q3eE7nLgC8BLz1It9ABkc+cdkBVMyluXCCFtioKXtsaarwu8jpQ5H2R19Dn3ogoyhJCyc+3e+D/FwD+SxHzFJj7tIAAAAABJRU5ErkJggg=='
			/>
		</defs>
	</svg>
);
