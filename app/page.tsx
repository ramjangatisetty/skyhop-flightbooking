'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plane, MapPin, Calendar, Users, Shield, Award, Globe2, CreditCard, Clock, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';

const heroBackgrounds = [
  {
    image: 'https://images.pexels.com/photos/1320686/pexels-photo-1320686.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Discover paradise',
    subtitle: 'Tropical destinations await',
  },
  {
    image: 'https://images.pexels.com/photos/346529/pexels-photo-346529.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Adventure calls',
    subtitle: 'Explore breathtaking landscapes',
  },
  {
    image: 'https://images.pexels.com/photos/466685/pexels-photo-466685.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Urban escapes',
    subtitle: 'Experience world-class cities',
  },
  {
    image: 'https://images.pexels.com/photos/358319/pexels-photo-358319.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Where will you go next?',
    subtitle: 'Explore the world with SkyHop',
  },
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useAuth();
  const [tripType, setTripType] = useState<'roundtrip' | 'oneway'>('roundtrip');
  const [currentBg, setCurrentBg] = useState(0);
  const [searchForm, setSearchForm] = useState({
    from: '',
    to: '',
    departDate: '',
    returnDate: '',
    pax: '1',
    cabin: 'ECONOMY',
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBg((prev) => (prev + 1) % heroBackgrounds.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams({
      from: searchForm.from.toUpperCase(),
      to: searchForm.to.toUpperCase(),
      date: searchForm.departDate,
      pax: searchForm.pax,
      cabin: searchForm.cabin,
    });
    router.push(`/flights/search?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-gradient-to-r from-teal-700 via-cyan-600 to-teal-700 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="bg-white p-2 rounded-md">
                <Plane className="h-6 w-6 text-teal-600 transform -rotate-45" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-white">SkyHop</span>
                <span className="text-xs text-cyan-100 -mt-1">Book. Fly. Explore.</span>
              </div>
            </div>

            {/* Main Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <button className="text-sm font-medium text-white hover:text-cyan-100 transition-colors">
                Book
              </button>
              <button className="text-sm font-medium text-white hover:text-cyan-100 transition-colors"
                onClick={() => user && router.push('/my-trips')}>
                My Trips
              </button>
              <button className="text-sm font-medium text-white hover:text-cyan-100 transition-colors">
                Flight Status
              </button>
              <button className="text-sm font-medium text-white hover:text-cyan-100 transition-colors">
                Travel Info
              </button>
            </div>

            {/* User Actions */}
            <div className="flex items-center gap-3">
              {user ? (
                <>
                  {(user.role === 'ADMIN' || user.role === 'OPS') && (
                    <Button variant="ghost" size="sm" onClick={() => router.push('/admin')} className="text-white hover:text-cyan-100 hover:bg-white/10">
                      {user.role === 'ADMIN' ? 'Admin' : 'Operations'}
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" className="text-white hover:text-cyan-100 hover:bg-white/10">
                    {user.name}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" size="sm" onClick={() => router.push('/auth/signin')} className="text-white hover:text-cyan-100 hover:bg-white/10">
                    Sign In
                  </Button>
                  <Button size="sm" onClick={() => router.push('/auth/signup')} className="bg-white text-teal-700 hover:bg-cyan-50 font-semibold">
                    Join Now
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Rotating Photo Backgrounds */}
      <div className="relative text-white overflow-hidden min-h-[600px]">
        {/* Background Slides */}
        {heroBackgrounds.map((bg, index) => (
          <div
            key={index}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              index === currentBg ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${bg.image})` }}
            />
            {/* Dark Overlay for text readability */}
            <div className="absolute inset-0 bg-black/40"></div>
          </div>
        ))}

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-20">
          {/* Hero Text with Fade Animation */}
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 transition-opacity duration-500">
              {heroBackgrounds[currentBg].title}
            </h1>
            <p className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto transition-opacity duration-500">
              {heroBackgrounds[currentBg].subtitle}
            </p>
          </div>

          {/* Background Indicators */}
          <div className="flex justify-center gap-2 mb-8">
            {heroBackgrounds.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBg(index)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentBg ? 'w-8 bg-white' : 'w-2 bg-white/50 hover:bg-white/75'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          {/* Booking Widget */}
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-2xl p-6 md:p-8 text-slate-900">
            {/* Trip Type Selector */}
            <div className="flex gap-4 mb-6 border-b border-slate-200 pb-4">
              <button type="button" onClick={() => setTripType('roundtrip')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  tripType === 'roundtrip' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}>
                Round trip
              </button>
              <button type="button" onClick={() => setTripType('oneway')}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
                  tripType === 'oneway' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-100'
                }`}>
                One way
              </button>
            </div>

            <form onSubmit={handleSearch}>
              {/* Search Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                {/* From */}
                <div className="space-y-2">
                  <Label htmlFor="from" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">From</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                    <Input id="from" placeholder="DAL" value={searchForm.from}
                      onChange={(e) => setSearchForm({ ...searchForm, from: e.target.value })}
                      className="pl-10 h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                      maxLength={3} required />
                  </div>
                </div>

                {/* To */}
                <div className="space-y-2">
                  <Label htmlFor="to" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">To</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                    <Input id="to" placeholder="AUS" value={searchForm.to}
                      onChange={(e) => setSearchForm({ ...searchForm, to: e.target.value })}
                      className="pl-10 h-12 text-base border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                      maxLength={3} required />
                  </div>
                </div>

                {/* Depart Date */}
                <div className="space-y-2">
                  <Label htmlFor="departDate" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Depart</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                    <Input id="departDate" type="date" value={searchForm.departDate}
                      onChange={(e) => setSearchForm({ ...searchForm, departDate: e.target.value })}
                      className="pl-10 h-12 border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                      min={new Date().toISOString().split('T')[0]} required />
                  </div>
                </div>

                {/* Return Date */}
                {tripType === 'roundtrip' && (
                  <div className="space-y-2">
                    <Label htmlFor="returnDate" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Return</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                      <Input id="returnDate" type="date" value={searchForm.returnDate}
                        onChange={(e) => setSearchForm({ ...searchForm, returnDate: e.target.value })}
                        className="pl-10 h-12 border-slate-300 focus:border-blue-500 focus:ring-blue-500"
                        min={searchForm.departDate || new Date().toISOString().split('T')[0]} />
                    </div>
                  </div>
                )}
              </div>

              {/* Secondary Options */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {/* Passengers */}
                <div className="space-y-2">
                  <Label htmlFor="pax" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Passengers</Label>
                  <div className="relative">
                    <Users className="absolute left-3 top-3 h-5 w-5 text-slate-400" />
                    <Input id="pax" type="number" min="1" max="9" value={searchForm.pax}
                      onChange={(e) => setSearchForm({ ...searchForm, pax: e.target.value })}
                      className="pl-10 h-12 border-slate-300 focus:border-blue-500 focus:ring-blue-500" required />
                  </div>
                </div>

                {/* Cabin Class */}
                <div className="space-y-2">
                  <Label htmlFor="cabin" className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Cabin</Label>
                  <select id="cabin" value={searchForm.cabin}
                    onChange={(e) => setSearchForm({ ...searchForm, cabin: e.target.value })}
                    className="w-full h-12 px-3 border border-slate-300 rounded-md focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-base">
                    <option value="ECONOMY">Economy</option>
                    <option value="PREMIUM_ECONOMY">Premium Economy</option>
                    <option value="BUSINESS">Business</option>
                    <option value="FIRST">First Class</option>
                  </select>
                </div>
              </div>

              {/* Search Button */}
              <Button type="submit" size="lg" className="w-full md:w-auto h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold">
                Search Flights
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Why Choose SkyHop Section */}
      <div className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why choose SkyHop?</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Experience seamless travel with our award-winning service
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Feature 1 */}
            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Shield className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Trusted & Secure</h3>
                <p className="text-slate-600 text-sm">
                  Book with confidence. Your data is protected with industry-leading security.
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Award className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">Best Price Guarantee</h3>
                <p className="text-slate-600 text-sm">
                  Find the lowest fares from all major airlines in one place.
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Globe2 className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">500+ Destinations</h3>
                <p className="text-slate-600 text-sm">
                  Fly anywhere in the world with our extensive network of routes.
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <Clock className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">24/7 Support</h3>
                <p className="text-slate-600 text-sm">
                  Our customer service team is always here to help you travel worry-free.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Popular Destinations */}
      <div className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Popular destinations</h2>
            <p className="text-lg text-slate-600">
              Discover amazing places around the world
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { city: 'New York', country: 'United States', code: 'JFK', image: 'from-blue-600 to-blue-800' },
              { city: 'Los Angeles', country: 'United States', code: 'LAX', image: 'from-orange-500 to-red-600' },
              { city: 'Miami', country: 'United States', code: 'MIA', image: 'from-cyan-500 to-blue-600' },
            ].map((dest) => (
              <div key={dest.code} className={`relative h-64 rounded-2xl overflow-hidden bg-gradient-to-br ${dest.image} group cursor-pointer`}>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all"></div>
                <div className="relative h-full flex flex-col justify-end p-6 text-white">
                  <h3 className="text-2xl font-bold mb-1">{dest.city}</h3>
                  <p className="text-sm opacity-90">{dest.country}</p>
                  <div className="mt-3">
                    <Button variant="secondary" size="sm" className="bg-white/20 hover:bg-white/30 text-white border-white/30">
                      Explore flights
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-600 p-2 rounded-md">
                  <Plane className="h-5 w-5 text-white transform -rotate-45" />
                </div>
                <span className="text-xl font-bold">SkyHop</span>
              </div>
              <p className="text-slate-400 text-sm">
                Your trusted partner for seamless travel experiences worldwide.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Press</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Travel Alerts</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Cookie Policy</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-sm text-slate-400">
            <p>&copy; 2025 SkyHop. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
