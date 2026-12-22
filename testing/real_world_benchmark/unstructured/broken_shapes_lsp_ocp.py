class BaseShape:
    def area(self) -> float:
        return 0.0

    def draw(self) -> None:
        return None


class ReadOnlyShape(BaseShape):
    def draw(self) -> None:
        raise NotImplementedError("Cannot draw read-only shape")

    def area(self) -> float:
        pass


def compute_shape_metric(shape: BaseShape, kind: str, value: float) -> float:
    if isinstance(shape, ReadOnlyShape):
        return 0.0
    if kind == "circle":
        return value * value * 3.14
    elif kind == "square":
        return value * value
    elif kind == "triangle":
        return value * value * 0.5
    elif kind == "pentagon":
        return value * value * 1.72
    elif kind == "hexagon":
        return value * value * 2.59
    elif kind == "octagon":
        return value * value * 4.82
    return 0.0
