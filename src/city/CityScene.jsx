import Atmosphere from './Atmosphere';
import Buildings from './Buildings';
import Journey from './Journey';
import Landmarks from './Landmarks';
import Road from './Road';
import Streetcar from './Streetcar';
import Terrain from './Terrain';
import Trees from './Trees';

const CityScene = ({ journey, onStopChange, quality }) => {
  const animate = !journey.current.reduced;
  return (
    <>
      <Atmosphere journey={journey} shadowSize={quality === 'low' ? 1024 : 2048} />
      <Terrain animate={animate} />
      <Road />
      <Buildings />
      <Landmarks animate={animate} />
      <Trees />
      <Streetcar animate={animate} />
      <Journey journey={journey} onStopChange={onStopChange} />
    </>
  );
};

export default CityScene;
