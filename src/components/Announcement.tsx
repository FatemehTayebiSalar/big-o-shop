import { hasText } from '../catalog/shopInfo';

type AnnouncementProps = {
    notice: string | undefined
}

export default function Announcement({ notice }: AnnouncementProps) {
    return (
        <div className="announcement">
            <p>{hasText(notice) ? notice : ""}</p>
        </div>
    )
}
