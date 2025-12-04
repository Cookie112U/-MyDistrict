import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Фикс для иконок маркеров в React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: iconRetina,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Данные городов
const citiesData = {
  'ekaterinburg': {
    name: 'Екатеринбург',
    coordinates: [56.8389, 60.6057],
    addresses: [
      { id: 1, address: 'ул. Ленина, 50', details: 'БЦ "Европа", 5 этаж' },
      { id: 2, address: 'ул. Малышева, 51', details: 'ТЦ "Гринвич", 3 этаж' },
      { id: 3, address: 'пр. Ленина, 101', details: 'Бизнес-центр "Президент"' },
      { id: 4, address: 'ул. Куйбышева, 44', details: 'ЖК "Вознесенский"' },
      { id: 5, address: 'ул. 8 Марта, 202', details: 'ТРЦ "Карнавал"' },
    ]
  },
  'nizhny-tagil': {
    name: 'Нижний Тагил',
    coordinates: [57.9194, 59.965],
    addresses: [
      { id: 6, address: 'ул. Карла Маркса, 35', details: 'ТЦ "КИТ", 2 этаж' },
      { id: 7, address: 'пр. Ленина, 27', details: 'Деловой центр "Тагил"' },
      { id: 8, address: 'ул. Фрунзе, 13', details: 'Административное здание' },
      { id: 9, address: 'ул. Островского, 4', details: 'Жилой комплекс' },
    ]
  }
};

export const StaticMap = ({ onAddressSelect }) => {
  const [selectedCity, setSelectedCity] = useState('ekaterinburg');
  const [selectedAddress, setSelectedAddress] = useState(null);
  
  const city = citiesData[selectedCity];
  const center = city.coordinates;
  
  const handleCityChange = (cityKey) => {
    setSelectedCity(cityKey);
    setSelectedAddress(null);
  };
  
  const handleAddressSelect = (address) => {
    setSelectedAddress(address);
    if (onAddressSelect) {
      onAddressSelect({
        city: city.name,
        address: address.address,
        details: address.details,
        coordinates: city.coordinates
      });
    }
  };
  
  return (
    <div className="w-full h-full flex flex-col">
      {/* Выбор города */}
      <div className={`p-4 border-b bg-gradient-to-r from-blue-50 to-purple-50`}>
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Выберите город</h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(citiesData).map(([key, cityInfo]) => (
            <button
              key={key}
              onClick={() => handleCityChange(key)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                selectedCity === key 
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md' 
                  : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cityInfo.name}
            </button>
          ))}
        </div>
      </div>
      
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Карта */}
        <div className="md:w-2/3 h-[400px] md:h-auto">
          <MapContainer
            center={center}
            zoom={13}
            className="w-full h-full"
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {city.addresses.map((addr, index) => (
              <Marker 
                key={addr.id} 
                position={[
                  center[0] + (Math.random() * 0.015 - 0.0075),
                  center[1] + (Math.random() * 0.015 - 0.0075)
                ]}
              >
                <Popup>
                  <div className="p-3 min-w-[200px]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <h4 className="font-bold text-gray-800">{city.name}</h4>
                    </div>
                    <p className="text-gray-700 font-medium">{addr.address}</p>
                    <p className="text-gray-600 text-sm mt-1">{addr.details}</p>
                    <button
                      onClick={() => handleAddressSelect(addr)}
                      className="mt-3 w-full px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all"
                    >
                      Выбрать этот адрес
                    </button>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        
        {/* Список адресов */}
        <div className="md:w-1/3 bg-gradient-to-b from-gray-50 to-white p-4 overflow-y-auto">
          <div className="mb-4">
            <h4 className="font-bold text-gray-800 text-lg mb-2">
              Адреса в <span className="text-blue-600">{city.name}</span>
            </h4>
            <p className="text-gray-600 text-sm">
              Нажмите на адрес или маркер на карте для выбора
            </p>
          </div>
          
          <div className="space-y-3">
            {city.addresses.map((addr) => (
              <div
                key={addr.id}
                className={`p-4 rounded-xl border cursor-pointer transition-all hover:shadow-lg ${
                  selectedAddress?.id === addr.id
                    ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-blue-100'
                    : 'border-gray-200 bg-white hover:border-blue-300'
                }`}
                onClick={() => handleAddressSelect(addr)}
              >
                <div className="flex items-start">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 flex-shrink-0 ${
                    selectedAddress?.id === addr.id
                      ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {addr.id}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h5 className="font-semibold text-gray-800">{addr.address}</h5>
                      {selectedAddress?.id === addr.id && (
                        <span className="text-green-600 font-medium text-sm flex items-center">
                          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                          Выбрано
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{addr.details}</p>
                    <div className="mt-2 text-xs text-blue-600">
                      {city.name}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Информация о выбранном адресе */}
          {selectedAddress && (
            <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-xl">
              <div className="flex items-center mb-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-blue-500 text-white flex items-center justify-center mr-3">
                  ✓
                </div>
                <h5 className="font-bold text-gray-800">Выбранный адрес:</h5>
              </div>
              <div className="ml-11">
                <p className="text-gray-800 font-semibold">{selectedAddress.address}</p>
                <p className="text-gray-600 text-sm mt-1">{selectedAddress.details}</p>
                <p className="text-blue-600 text-sm mt-2 font-medium">Город: {city.name}</p>
                
                <div className="mt-4 pt-3 border-t border-green-200">
                  <button
                    onClick={() => {
                      const fullAddress = `${city.name}, ${selectedAddress.address}`;
                      alert(`Выбран адрес: ${fullAddress}`);
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-green-500 to-blue-500 text-white font-medium rounded-lg hover:from-green-600 hover:to-blue-600 transition-all shadow-md"
                  >
                    Подтвердить выбор
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Инструкция */}
          <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200">
            <h6 className="font-semibold text-gray-700 mb-2 flex items-center">
              <svg className="w-4 h-4 mr-2 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              Как выбрать адрес
            </h6>
            <ul className="text-gray-600 text-sm space-y-1">
              <li className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
                Нажмите на маркер на карте
              </li>
              <li className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
                Или выберите адрес из списка
              </li>
              <li className="flex items-center">
                <div className="w-4 h-4 rounded-full bg-purple-500 mr-2"></div>
                Подтвердите выбор кнопкой ниже
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaticMap;