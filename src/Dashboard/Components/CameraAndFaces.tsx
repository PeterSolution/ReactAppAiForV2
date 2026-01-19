import React, { useEffect, useState } from 'react';

interface Props {
    userid: number;
}

const FaceImage: React.FC<Props> = ({ userid }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        const fetchImage = async () => {
            setLoading(true);
            setError(null);
            
            try {
                const response = await fetch(`http://localhost:5000/images/${userid}`);
                console.log(`http://localhost:5000/images/${userid}`);
                if (!response.ok) {
                    setError('Nie znaleziono zdjęcia');
                    setLoading(false);
                    return;
                }
                
                const blob = await response.blob();
                const url = URL.createObjectURL(blob);
                setImageUrl(url);
                setLoading(false);

            } catch (err) {
                setError('Błąd pobierania zdjęcia');
                setLoading(false);
            }
        };

        fetchImage();

        return () => {
            if (imageUrl) {
                URL.revokeObjectURL(imageUrl);
            }
        };
    }, [userid]);

    if (loading) return <p>Ładowanie...</p>;
    if (error) return <p style={{color: 'red'}}>{error}</p>;
    if (!imageUrl) return <p>Brak zdjęcia</p>;

    return (
        <div>
            <h2>Ostatnia twoja twarz</h2>
            <img 
                src={imageUrl} 
                alt="Twarz" 
                style={{width: '45vw', height: '70vh', borderRadius: '8px'}}
            />
        </div>
    );
};

export default FaceImage;