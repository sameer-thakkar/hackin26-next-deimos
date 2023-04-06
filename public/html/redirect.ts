/* eslint-disable */
const redirectToLandingPage = (landingUrl: any) => {
	return `
        <!DOCTYPE html>
        <html lang='en'>
            <head>
            	<style>
					html {
						height: 100%;
						width: 100%;
						color: #545454;
					}
					body{
						position: relative;
						color: #545454;
					}
					.page-loader {
						width: 100%;
						height: 100vh;
						text-align: center;
					}
					.page-loader .spinning-loader {
						position: relative;
						top: 50vh;
						transform: translateY(-50%);
						width: 48px;
						height: 48px;
						margin: auto;
					}
					.page-loader .spinning-loader:before, .page-loader .spinning-loader:after {
						content: '';
						position: absolute;
						top: -6px;
						left: -6px;
						width: 100%;
						height: 100%;
						border-radius: 100%;
						border: 6px solid transparent;
						border-top-color: #8000ff;
					}
					.page-loader .spinning-loader:before {
						z-index: 100;
						animation: spin 1s infinite;
					}
					.page-loader .spinning-loader:after {
						border: 6px solid #e7e7e7;
					}
					@keyframes spin {
					0%{
						-webkit-transform: rotate(0deg);
					 	-ms-transform: rotate(0deg) ;
					 	-o-transform: rotate(0deg) ; 
					 	transform: rotate(0deg) ;
					 } 
					 100%{
						 -webkit-transform:rotate(360deg) ; 
						 -ms-transform: rotate(360deg) ; 
						 -o-transform:rotate(360deg) ; 
						 transform: rotate(360deg) ;}
					}
				</style>
                <script>
                setTimeout(function(){
                    window.location.href="${landingUrl}"
					}, 2000);
                </script>
            </head>
            <body>
            	<div class="page-loader">
            		<div class='spinning-loader' />
            	</div>
            </body>
        </html>`;
};

export default redirectToLandingPage;
