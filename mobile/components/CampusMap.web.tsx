import React from 'react';

interface CampusMapProps {
  stops: any[];
  currentStop: string;
}

export default function CampusMap({ stops, currentStop }: CampusMapProps) {
  
  let origin = 'Istanbul';
  if (currentStop === 'Çekmeköy Metrogarden - Şile') origin = 'Metrogarden+AVM,+Cekmekoy,+Istanbul';
  else if (currentStop === 'Kadıköy - Şile') origin = 'Rihtim+Deniz+Hotel,+Kadikoy,+Istanbul';
  else if (currentStop === 'Maslak - Şile') origin = 'Maslak+Campus,+Istanbul';
  else if (currentStop === 'Pendik - Şile') origin = 'Pendik+YHT+Istasyonu,+Istanbul';

  const destination = 'FMV+Isik+University,+Sile,+Istanbul';
  const src = `https://maps.google.com/maps?saddr=${origin}&daddr=${destination}&t=k&output=embed`;

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <iframe 
        width="100%" 
        height="100%" 
        frameBorder="0" 
        style={{ border: 0 }}
        src={src}
        allowFullScreen
      ></iframe>
    </div>
  );
}
