import { supabaseServer } from '../../lib/supabaseServer'

export const dynamic = 'force-dynamic'

export default async function RankingsPage() {
  const { data: rankings, error } = await supabaseServer
    .from('rankings')
    .select(`
      position,
      trend,
      editor_note,
      artists (
        name,
        photo_url
      )
    `)
    .order('position', { ascending: true })

  return (
    <main className="min-h-screen bg-[#020617] text-white p-8 pt-24 bg-[url('/grid.svg')]">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-2 text-blue-400">Top 10 Power Rankings</h1>
        <p className="text-gray-400 mb-12">The official Salone Culture charts, curated by Zero Entertainment.</p>

        <div className="space-y-4">
          {rankings?.map((item: any) => (
            <div key={item.position} className="flex items-center bg-gray-900/50 border border-white/10 p-6 rounded-xl hover:border-blue-500/50 transition-all">
              <span className="text-4xl font-black text-gray-700 mr-8 w-12">{item.position}</span>
              <img 
                src={item.artists?.photo_url || '/placeholder-artist.jpg'} 
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-500" 
                alt={item.artists?.name || 'Artist'} 
              />
              <div className="ml-6 flex-1">
                <h3 className="text-2xl font-bold">{item.artists?.name || 'Unknown Artist'}</h3>
                {item.editor_note && (
                  <p className="text-sm text-gray-500 italic">"{item.editor_note}"</p>
                )}
              </div>
              <div className={`text-xl font-bold ${item.trend === 'up' ? 'text-green-500' : item.trend === 'down' ? 'text-red-500' : 'text-gray-400'}`}>
                {item.trend === 'up' ? '↑' : item.trend === 'down' ? '↓' : '—'}
              </div>
            </div>
          ))}
          {(!rankings || rankings.length === 0) && (
            <p className="text-center text-gray-500 py-12">No rankings available this week.</p>
          )}
        </div>
      </div>
    </main>
  )
}