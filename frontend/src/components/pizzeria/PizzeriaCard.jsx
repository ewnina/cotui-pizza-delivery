import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Star, Phone } from 'lucide-react';

export default function PizzeriaCard({ pizzeria }) {
  return (
    <Link
      to={`/pizzeria/${pizzeria.id}`}
      className="card hover:shadow-md transition-shadow cursor-pointer"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900 mb-2">
            {pizzeria.nombre}
          </h3>
          <p className="text-gray-600 text-sm mb-4">
            {pizzeria.descripcion}
          </p>
          
          <div className="space-y-2">
            {/* Rating */}
            <div className="flex items-center space-x-1 text-sm">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="font-medium">{pizzeria.rating || '0.0'}</span>
            </div>
            
            {/* Tiempo de preparación */}
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <Clock className="w-4 h-4" />
              <span>{pizzeria.tiempo_prep || 30} min</span>
            </div>
            
            {/* Teléfono */}
            {pizzeria.telefono && (
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="w-4 h-4" />
                <span>{pizzeria.telefono}</span>
              </div>
            )}
          </div>
        </div>
        
        {/* Badge de disponible */}
        <div className="ml-4">
          <span className="inline-block px-3 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">
            Disponible
          </span>
        </div>
      </div>
    </Link>
  );
}
