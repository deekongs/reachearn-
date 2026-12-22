export default function Loader({label='Please wait'}:{label?:string}){
 return <span className="re-loader" role="status" aria-label={label}><span className="re-ring"/><span className="re-dot"/></span>
}
export function LoaderOverlay({label='Working on it'}:{label?:string}){
 return <div className="re-overlay"><div className="re-box"><Loader label={label}/><p>{label}...</p></div></div>
}
