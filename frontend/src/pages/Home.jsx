import React, { useEffect, useState } from 'react';
import { getPizzerias } from '../services/api';
import PizzeriaCard from '../components/pizzeria/PizzeriaCard';
import Loading from '../components/common/Loading';
import { Pizza } from 'lucide-react';

export default function Home() {
  const [pizzerias, setPizzerias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadPizzerias();
  }, []);

  const loadPizzerias = async () => {
    try {
      setLoading(true);
      const response = await getPizzerias();
      setPizzerias(response.data);
    } catch (err) {
      setError('Error al cargar las pizzerías');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white py-12">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Pizza className="w-12 h-12" />
            <h1 className="text-4xl md:text-5xl font-bold">
              Cotuí Fast Food
            </h1>
          </div>
          <p className="text-center text-xl opacity-90">
            Llegamos antes que tu hambre se entere, directo a tu puerta
	  </p>
        </div>
      </div>

      {/* Pizzerías Section */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Pizzerías Disponibles
        </h2>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {pizzerias.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No hay pizzerías disponibles</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pizzerias.map((pizzeria) => (
              <PizzeriaCard key={pizzeria.id} pizzeria={pizzeria} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
