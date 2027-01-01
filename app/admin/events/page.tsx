import CategoryArticlesManager from '../_components/CategoryArticlesManager'

export default function AdminEventsPage() {
  return (
    <CategoryArticlesManager
      category="EVENTS"
      title="Events & Shows"
      description="Post concerts, premieres, festivals, and ticketed cultural events for the Events page."
      publicHref="/events"
      itemLabel="Event"
    />
  )
}
