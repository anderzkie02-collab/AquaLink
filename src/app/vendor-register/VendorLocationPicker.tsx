"use client";
import {useEffect,useRef,useState} from "react";

declare global { interface Window { L?: any } }
type Props={latitude:string;longitude:string;onChange:(latitude:string,longitude:string)=>void};
const CENTER:[number,number]=[10.6765,122.9509];
const MIN_LAT=10.45,MAX_LAT=10.88,MIN_LNG=122.78,MAX_LNG=123.16;

export default function VendorLocationPicker({latitude,longitude,onChange}:Props){
 const mapElement=useRef<HTMLDivElement|null>(null);
 const mapRef=useRef<any>(null);
 const markerRef=useRef<any>(null);
 const onChangeRef=useRef(onChange);
 const [status,setStatus]=useState("Loading interactive map…");
 useEffect(()=>{onChangeRef.current=onChange},[onChange]);
 useEffect(()=>{
  let cancelled=false;
  const load=async()=>{
   if(!document.querySelector('link[data-aqualink-leaflet]')){
    const link=document.createElement("link");link.rel="stylesheet";link.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";link.dataset.aqualinkLeaflet="1";document.head.appendChild(link);
   }
   if(!window.L){
    let script=document.querySelector<HTMLScriptElement>('script[data-aqualink-leaflet]');
    if(!script){script=document.createElement("script");script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.dataset.aqualinkLeaflet="1";document.body.appendChild(script);}
    await new Promise<void>((resolve,reject)=>{if(window.L){resolve();return;}script!.addEventListener("load",()=>resolve(),{once:true});script!.addEventListener("error",()=>reject(new Error("Map library could not be loaded.")),{once:true});});
   }
   if(cancelled||!mapElement.current||mapRef.current)return;
   const L=window.L;const map=L.map(mapElement.current,{scrollWheelZoom:true}).setView(CENTER,13);
   L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
   const bounds=L.latLngBounds([[MIN_LAT,MIN_LNG],[MAX_LAT,MAX_LNG]]);map.setMaxBounds(bounds.pad(0.08));
   const parsedLat=Number(latitude),parsedLng=Number(longitude);
   const start=Number.isFinite(parsedLat)&&Number.isFinite(parsedLng)&&parsedLat>=MIN_LAT&&parsedLat<=MAX_LAT&&parsedLng>=MIN_LNG&&parsedLng<=MAX_LNG?[parsedLat,parsedLng]:CENTER;
   const marker=L.marker(start,{draggable:true}).addTo(map);
   const update=(lat:number,lng:number)=>{if(lat<MIN_LAT||lat>MAX_LAT||lng<MIN_LNG||lng>MAX_LNG){setStatus("Please choose a point within Bacolod City.");return;}marker.setLatLng([lat,lng]);onChangeRef.current(lat.toFixed(6),lng.toFixed(6));setStatus("Location selected. Drag the pin or click the map to adjust it.");};
   marker.on("dragend",()=>{const p=marker.getLatLng();update(p.lat,p.lng);});
   map.on("click",(e:any)=>update(e.latlng.lat,e.latlng.lng));
   mapRef.current=map;markerRef.current=marker;setStatus("Click the map or drag the pin to your station location.");
   setTimeout(()=>map.invalidateSize(),150);
  };
  load().catch(()=>setStatus("The map could not be loaded. Check your internet connection and enter the coordinates below."));
  return()=>{cancelled=true;if(mapRef.current){mapRef.current.remove();mapRef.current=null;markerRef.current=null;}};
 },[]);
 return <section className="location-picker">
  <div className="location-picker-heading"><b>Pin your station location</b><span className="muted">Bacolod City only</span></div>
  <p className="muted">Click the exact location of your water-refilling station, or drag the pin to fine-tune it.</p>
  <div ref={mapElement} className="vendor-map" role="application" aria-label="Interactive map for selecting the water station location"/>
  <p className="map-status" aria-live="polite">{status}</p>
  <div className="coordinate-preview"><span>Selected latitude: <b>{latitude}</b></span><span>Selected longitude: <b>{longitude}</b></span></div>
 </section>;
}
